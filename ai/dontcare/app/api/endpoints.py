from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, StreamingResponse
import os, json, asyncio, httpx
import google.auth
from google.auth.transport.requests import Request as GoogleRequest
from pathlib import Path
from dotenv import load_dotenv
from google.oauth2 import id_token
from datetime import datetime
import time


PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(PROJECT_ROOT / ".env", override=False)

router = APIRouter(tags=["vertex-ai"])


PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION")
AGENT_ENGINE_ID = os.getenv("AGENT_ENGINE_ID")

BASE_V1 = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}"
BASE_V1BETA1 = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}"
QUERY_URL = f"{BASE_V1}:query"
STREAM_QUERY_URL = f"{BASE_V1BETA1}:streamQuery"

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


# 1) 세션 생성 (표준 REST API 사용)
@router.post("/sessions")
async def create_session(body: dict) -> JSONResponse:
    """
    body: { "user_id": "u_123", "state": {...}, "displayName": "표시이름"(선택) }
    """
    user_id = body.get("user_id")
    display_name = body.get("displayName")
    state = body.get("state") or {}

    # 표준 REST API 호출
    sessions_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions"
    
    # 표준 Session 객체 구성
    session_data = {
        "userId": user_id,
        "sessionState": state
    }
    
    # displayName이 제공되면 포함
    if display_name:
        session_data["displayName"] = display_name

    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(sessions_url, headers=_headers(), json=session_data)

    if r.status_code >= 400:
        return _err(r)
    
    # 표준 REST API 응답 처리
    data = r.json()
    
    # 프론트엔드 호환성을 위해 응답 구조 조정
    if "name" in data:
        # Session name에서 ID 추출
        data["id"] = data["name"].split("/")[-1]
        
        # createTime/updateTime을 lastUpdateTime으로 매핑
        if "updateTime" in data:
            try:
                dt = datetime.fromisoformat(data["updateTime"].replace("Z", "+00:00"))
                data["lastUpdateTime"] = time.mktime(dt.timetuple())
            except:
                data["lastUpdateTime"] = 0
    
    # ADK 스타일 응답 구조로 래핑 (기존 프론트엔드 호환성)
    return JSONResponse({"output": data})


# 2) 세션 목록 (표준 REST API 사용)
@router.get("/sessions")
async def list_sessions(user_id: str) -> JSONResponse:
    # 표준 REST API 호출
    sessions_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions"
    
    # 특정 사용자의 세션만 필터링
    params = {"filter": f'userId="{user_id}"'}
    
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(sessions_url, headers=_headers(), params=params)

    if r.status_code >= 400:
        return _err(r)

    # 표준 REST API 응답 (displayName 자동 포함)
    data = r.json()
    
    # 프론트엔드 호환성을 위해 응답 구조 조정
    if "sessions" in data:
        # Session name에서 ID 추출 (프론트엔드에서 session.id 사용 중)
        for session in data["sessions"]:
            if "name" in session:
                # projects/.../sessions/{session_id}에서 session_id 추출
                session["id"] = session["name"].split("/")[-1]
            
            # createTime/updateTime을 lastUpdateTime으로 매핑 (호환성)
            if "updateTime" in session:
                # RFC 3339를 Unix timestamp로 변환 (기존 프론트엔드 호환성)
                try:
                    dt = datetime.fromisoformat(session["updateTime"].replace("Z", "+00:00"))
                    session["lastUpdateTime"] = time.mktime(dt.timetuple())
                except:
                    session["lastUpdateTime"] = 0
    
    # ADK 스타일 응답 구조로 래핑 (기존 프론트엔드 호환성)
    return JSONResponse({"output": data})


# 3) 세션 조회 (표준 REST API 사용)
@router.get("/sessions/{session_id}")
async def get_session(user_id: str, session_id: str) -> JSONResponse:
    # 표준 REST API 호출
    session_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions/{session_id}"
    
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(session_url, headers=_headers())

    if r.status_code >= 400:
        return _err(r)

    # 표준 REST API 응답 처리 (displayName 자동 포함)
    data = r.json()
    
    # 프론트엔드 호환성을 위해 응답 구조 조정
    if "name" in data:
        data["id"] = data["name"].split("/")[-1]
        
        if "updateTime" in data:
            from datetime import datetime
            import time
            try:
                dt = datetime.fromisoformat(data["updateTime"].replace("Z", "+00:00"))
                data["lastUpdateTime"] = time.mktime(dt.timetuple())
            except:
                data["lastUpdateTime"] = 0
    
    # ADK 스타일 응답 구조로 래핑 (기존 프론트엔드 호환성)
    return JSONResponse({"output": data})


# 4) 세션 업데이트 (표준 REST API 사용)
@router.patch("/sessions/{session_id}")
async def update_session(session_id: str, user_id: str, body: dict) -> JSONResponse:
    """
    body: { "displayName": "표시이름", "sessionState": {...} }
    query params: user_id
    """
    display_name = body.get("displayName")
    session_state = body.get("sessionState")

    if not display_name and not session_state:
        return JSONResponse(
            status_code=400, content={"error": "displayName or sessionState is required"}
        )

    # 표준 REST API 호출
    session_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions/{session_id}"

    # 업데이트할 필드들만 포함
    update_payload = {
        "userId": user_id,  # 필수 필드
    }
    
    if display_name:
        update_payload["displayName"] = display_name
    
    if session_state:
        update_payload["sessionState"] = session_state

    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.patch(session_url, headers=_headers(), json=update_payload)

    if r.status_code >= 400:
        return _err(r)
    
    # 표준 REST API 응답 처리
    data = r.json()
    
    # 프론트엔드 호환성을 위해 응답 구조 조정
    if "name" in data:
        data["id"] = data["name"].split("/")[-1]
        
        if "updateTime" in data:
            from datetime import datetime
            import time
            try:
                dt = datetime.fromisoformat(data["updateTime"].replace("Z", "+00:00"))
                data["lastUpdateTime"] = time.mktime(dt.timetuple())
            except:
                data["lastUpdateTime"] = 0
    
    return JSONResponse(data)


# 5) 세션 삭제 (표준 REST API 사용)
@router.delete("/sessions/{session_id}")
async def delete_session(user_id: str, session_id: str) -> JSONResponse:
    # 표준 REST API 호출
    session_url = f"https://{LOCATION}-aiplatform.googleapis.com/v1beta1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}/sessions/{session_id}"
    
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.delete(session_url, headers=_headers())
    
    if r.status_code >= 400:
        return _err(r)
        
    # 삭제 성공 응답 (일반적으로 빈 객체)
    return JSONResponse(r.json() if r.text else {})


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

    # Vertex AI Reasoning Engine은 단순한 input 형태를 요구합니다
    payload = {"input": body.get("message", "")}
    
    # session_id가 있으면 별도 필드로 전달
    if "session_id" in body and body["session_id"]:
        payload["sessionId"] = body["session_id"]
    
    # user_id 처리 (필요한 경우)
    if "user_id" in body and body["user_id"]:
        payload["userId"] = body["user_id"]

    async def sse_gen():
        async with httpx.AsyncClient(timeout=None) as client:
            try:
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
            finally:
                await client.aclose()
    return StreamingResponse(
        sse_gen(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
