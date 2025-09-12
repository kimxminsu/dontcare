from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import endpoints

app = FastAPI()

origins = [
    "http://localhost:3000",      # React 개발서버 주소 예시
    "http://localhost:7000",      # Django 서버 주소 (필요시)
    "http://localhost:9000",      # FastAPI 서버 주소 (필요시)
    "http://j13e107.p.ssafy.io:3000",
    "http://j13e107.p.ssafy.io:7000",
    "http://j13e107.p.ssafy.io:9000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,        # 허용할 출처 리스트
    allow_credentials=True,
    allow_methods=["*"],          # 모든 HTTP 메서드 허용
    allow_headers=["*"],          # 모든 헤더 허용
)

app.include_router(endpoints.router)
