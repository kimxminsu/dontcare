from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, StreamingResponse
import os, json, asyncio, httpx, logging
import google.auth
from google.auth.transport.requests import Request as GoogleRequest
from pathlib import Path
from dotenv import load_dotenv
from google.oauth2 import id_token


PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env", override=False)

router = APIRouter(tags=["vertex-ai"])


PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION")
AGENT_ENGINE_ID = os.getenv("AGENT_ENGINE_ID")

BASE_V1 = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}"
# BASE_V1BETA1 = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}"
QUERY_URL = f"{BASE_V1}:query"
STREAM_QUERY_URL = f"{BASE_V1}:streamQuery"

_SCOPES = ["https://www.googleapis.com/auth/cloud-platform"]


def _access_token() -> str:
    creds, _ = google.auth.default(scopes=_SCOPES)
    if not creds.valid:
        creds.refresh(GoogleRequest())
    return creds.token


def validate_env_vars():
    required_vars = {
        "GOOGLE_CLOUD_PROJECT": PROJECT_ID,
        "GOOGLE_CLOUD_LOCATION": LOCATION,
        "AGENT_ENGINE_ID": AGENT_ENGINE_ID,
    }

    missing_vars = [key for key, value in required_vars.items() if not value]
    if missing_vars:
        raise ValueError(
            f"Missing required environment variables: {', '.join(missing_vars)}"
        )


def _headers():
    token = _access_token()
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "x-goog-user-project": PROJECT_ID,  # 권장
    }


def _err(r: httpx.Response):
    try:
        content = r.json()
    except Exception:
        content = {"text": r.text}
    return JSONResponse(status_code=r.status_code, content=content)


# 1) 세션 생성
@router.post("/sessions")
async def create_session(body: dict) -> JSONResponse:
    """
    body: { "user_id": "u_123", "state": {...}, "display_name": "표시이름"(선택) }
    """
    user_id = body.get("user_id")
    display_name = body.get("display_name")

    # 1단계: Google Cloud API로 세션 생성
    payload = {
        "classMethod": "async_create_session",
        "input": {
            "user_id": user_id,
            "state": body.get("state") or {},
        },
    }


    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)


    if r.status_code >= 400:
        return _err(r)

    session_data = r.json()

    # 2단계: display_name이 제공되었으면 v1beta1 API로 업데이트
    if display_name and "output" in session_data and "id" in session_data["output"]:
        session_id = session_data["output"]["id"]
        session_name = f"projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions/{session_id}"
        patch_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/{session_name}?updateMask=displayName"

        # 올바른 API 형식: session 객체로 감싸고 updateMask 사용
        update_payload = {
            "session": {
                "displayName": display_name
            }
        }

        async with httpx.AsyncClient(timeout=30) as client:
            patch_r = await client.patch(
                patch_url,
                headers=_headers(),
                json=update_payload
            )

        # displayName 업데이트가 성공했으면 응답에 포함
        if patch_r.status_code < 400:
            session_data["output"]["displayName"] = display_name
        else:
            # PATCH 실패 로깅 (디버깅용)
            logging.error(f"Failed to update displayName for session {session_id}: {patch_r.status_code}, {patch_r.text}")

    return JSONResponse(session_data)


# 2) 세션 목록
@router.get("/sessions")
async def list_sessions(user_id: str) -> JSONResponse:
    payload = {"classMethod": "async_list_sessions", "input": {"user_id": user_id}}
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)

    if r.status_code >= 400:
        return _err(r)

    # 응답에서 displayName 필드명을 displayName으로 통일
    response_data = r.json()
    if "output" in response_data and "sessions" in response_data["output"]:
        for session in response_data["output"]["sessions"]:
            if "display_name" in session:
                session["displayName"] = session.pop("display_name")

    return JSONResponse(response_data)


# 3) 세션 조회
@router.get("/sessions/{session_id}")
async def get_session(user_id: str, session_id: str) -> JSONResponse:
    payload = {
        "classMethod": "async_get_session",
        "input": {"user_id": user_id, "session_id": session_id},
    }
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)

    if r.status_code >= 400:
        return _err(r)

    # 응답에서 displayName 필드명을 displayName으로 통일
    response_data = r.json()
    if "output" in response_data and "display_name" in response_data["output"]:
        response_data["output"]["displayName"] = response_data["output"].pop(
            "display_name"
        )

    return JSONResponse(response_data)


# 4) 세션 업데이트 (displayName 설정)
@router.patch("/sessions/{session_id}")
async def update_session(session_id: str, body: dict) -> JSONResponse:
    """
    body: { "display_name": "표시이름" }
    """
    display_name = body.get("display_name")

    if not display_name:
        return JSONResponse(
            status_code=400, content={"error": "display_name is required"}
        )

    # Google Cloud API를 직접 호출하여 displayName 업데이트
    session_name = f"projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions/{session_id}"

    # 올바른 API 형식: session 객체로 감싸고 updateMask 사용
    update_payload = {
        "session": {
            "displayName": display_name
        }
    }

    # Google Cloud API PATCH 요청 (updateMask 포함)
    patch_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/{session_name}?updateMask=displayName"

    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.patch(patch_url, headers=_headers(), json=update_payload)

    if r.status_code >= 400:
        # 실패 로깅 (디버깅용)
        logging.error(f"Failed to update session {session_id} displayName: {r.status_code}, {r.text}")
        return _err(r)

    return JSONResponse(r.json())


# 5) 세션 삭제
@router.delete("/sessions/{session_id}")
async def delete_session(user_id: str, session_id: str) -> JSONResponse:
    payload = {
        "classMethod": "async_delete_session",
        "input": {"user_id": user_id, "session_id": session_id},
    }
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)
    return _err(r) if r.status_code >= 400 else JSONResponse(r.json())


# 5) 스트리밍
@router.post("/stream")
async def ai_stream(request: Request):
    body = await request.json()
    token = _access_token()
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "x-goog-user-project": PROJECT_ID,
    }

    input_payload = {
        "message": body.get("message", ""),
        "user_id": body.get("user_id"),
    }

    if "session_id" in body and body["session_id"]:
        input_payload["session_id"] = body["session_id"]

    payload = {"classMethod": "async_stream_query", "input": input_payload}

    async def sse_gen():
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream(
                "POST", STREAM_QUERY_URL, headers=headers, json=payload
            ) as r:
                if r.status_code >= 400:
                    err = await r.aread()
                    yield f"event: error\ndata: {err.decode()}\n\n".encode()
                    return
                async for chunk in r.aiter_bytes():
                    if chunk:
                        yield b"data: " + chunk + b"\n\n"
                        await asyncio.sleep(0)

    return StreamingResponse(
        sse_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
