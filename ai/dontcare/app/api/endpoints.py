from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, StreamingResponse
import os, json, asyncio, httpx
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
QUERY_URL        = f"{BASE_V1}:query"
STREAM_QUERY_URL = f"{BASE_V1}:streamQuery"

# QUERY_URL = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}:query"
# STREAM_QUERY_URL = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{AGENT_ENGINE_ID}:streamQuery"

_SCOPES = ["https://www.googleapis.com/auth/cloud-platform"]

def _access_token() -> str:
    creds, _ = google.auth.default(scopes=_SCOPES)
    if not creds.valid:
        creds.refresh(GoogleRequest())
    print("Service Account:", getattr(creds, "service_account_email", None))
    return creds.token

def validate_env_vars():
    required_vars = {
        "GOOGLE_CLOUD_PROJECT": PROJECT_ID,
        "GOOGLE_CLOUD_LOCATION": LOCATION,
        "AGENT_ENGINE_ID": AGENT_ENGINE_ID
    }
    
    missing_vars = [key for key, value in required_vars.items() if not value]
    if missing_vars:
        raise ValueError(f"Missing required environment variables: {', '.join(missing_vars)}")

def _headers():
    token = _access_token()
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "x-goog-user-project": PROJECT_ID,  # 권장
    }

def _err(r: httpx.Response):
    return JSONResponse(status_code=r.status_code, content=r.json())

# 1) 세션 생성
@router.post("/sessions")
async def create_session(body: dict):
    """
    body: { "user_id": "u_123", "state": {...} (선택) }
    """
    payload = {
        "classMethod": "async_create_session",
        "input": {
            "user_id": body.get("user_id"),
            "state": body.get("state") or {}
        }
    }
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)
    return _err(r) if r.status_code >= 400 else JSONResponse(r.json())

# 2) 세션 목록
@router.get("/sessions")
async def list_sessions(user_id: str):
    payload = {
        "classMethod": "async_list_sessions",
        "input": { 
            "user_id": user_id
            }
    }
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)
    return _err(r) if r.status_code >= 400 else JSONResponse(r.json())

# 3) 세션 조회
@router.get("/sessions/{session_id}")
async def get_session(user_id: str, session_id: str):
    payload = {
        "classMethod": "async_get_session",
        "input": {
            "user_id": user_id,
            "session_id": session_id
        }
    }
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)
    return _err(r) if r.status_code >= 400 else JSONResponse(r.json())

# 4) 세션 삭제
@router.delete("/sessions/{session_id}")
async def delete_session(user_id: str, session_id: str):
    payload = {
        "classMethod": "async_delete_session",
        "input": {
            "user_id": user_id,
            "session_id": session_id
        }
    }
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(QUERY_URL, headers=_headers(), json=payload)
    return _err(r) if r.status_code >= 400 else JSONResponse(r.json())

# @router.post("/query")
# async def ai_query(body: dict):
#     validate_env_vars()
#     token = _access_token()
#     if not token:
#         raise ValueError("Failed to obtain access token")
    
#     headers = {
#         "Authorization": f"Bearer {token}",
#         "Content-Type": "application/json",
#         "x-goog-user-project": PROJECT_ID,
#     }
#     payload = {
#         "input": {
#             "message": body.get("message", ""),
#             "user_id": body.get("user_id"),
#         },
#     }
#     async with httpx.AsyncClient(timeout=60) as client:
#         r = await client.post(QUERY_URL, headers=headers, json=payload)
#         if r.status_code >= 400:
#             return JSONResponse(status_code=r.status_code, content=r.json())
#         return JSONResponse(status_code=200, content=r.json())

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
        "message": body.get("message",""),
        "user_id": body.get("user_id"),
    }

    if "session_id" in body and body["session_id"]:
        input_payload["session_id"] = body["session_id"]

    payload = {
        "classMethod": "async_stream_query",
        "input": {
            input_payload
        }
    }

    async def sse_gen():
        async with httpx.AsyncClient(timeout=None) as client:
            async with client.stream("POST", STREAM_QUERY_URL, headers=headers, json=payload) as r:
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
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive"},
    )