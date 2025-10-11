import vertexai
import os
from pathlib import Path
from dotenv import load_dotenv
from agents.agent import root_agent
from vertexai import agent_engines
from google.adk.memory import VertexAiMemoryBankService

# 환경변수 로딩
PROJECT_ROOT = Path(__file__).resolve().parent
load_dotenv(PROJECT_ROOT / ".env", override=False)

# 환경변수에서 중요한 설정값들 가져오기
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION")
STAGING_BUCKET = os.getenv("GOOGLE_CLOUD_STAGING_BUCKET")
RESOURCE_NAME = os.getenv("AGENT_ENGINE_NAME")
SERVICE_ACCOUNT = os.getenv("SERVICE_ACCOUNT")

# 보안: 필수 환경변수 검증
required_gcp_vars = {
    "GOOGLE_CLOUD_PROJECT": PROJECT_ID,
    "GOOGLE_CLOUD_LOCATION": LOCATION,
    "GOOGLE_CLOUD_STAGING_BUCKET": STAGING_BUCKET,
    "AGENT_ENGINE_NAME": RESOURCE_NAME,
    "SERVICE_ACCOUNT": SERVICE_ACCOUNT
}

missing_vars = [var_name for var_name, var_value in required_gcp_vars.items() if not var_value]
if missing_vars:
    raise RuntimeError(f"필수 GCP 환경변수가 설정되지 않았습니다: {', '.join(missing_vars)}")

# 보안: 환경변수 검증 (security_utils 모듈 사용)
try:
    from security_utils import load_and_validate_env_vars, secure_env_setup

    # 보안 설정 검증
    secure_env_setup(PROJECT_ROOT)

    # 필수 환경변수 검증
    required_env_vars = ["GOOGLE_API_KEY", "DART_API_KEY", "GMS_API_KEY"]
    validated_vars = load_and_validate_env_vars(required_env_vars)

except ImportError:
    # security_utils가 없는 경우 기본 검증
    missing_vars = [var for var in ["GOOGLE_API_KEY", "DART_API_KEY", "GMS_API_KEY"] if not os.getenv(var)]
    if missing_vars:
        raise RuntimeError(f"필수 환경변수가 설정되지 않았습니다: {', '.join(missing_vars)}")

except ValueError as e:
    raise RuntimeError(f"환경변수 검증 실패: {e}")



# Vertex AI 초기화
vertexai.init(project=PROJECT_ID, location=LOCATION)

client = vertexai.Client(project=PROJECT_ID, location=LOCATION)

app = agent_engines.AdkApp(agent=root_agent, enable_tracing=True)

cfg = {
    "staging_bucket": STAGING_BUCKET,
    "service_account": SERVICE_ACCOUNT,
    "requirements": [
        "google-cloud-aiplatform[agent_engines,adk]==1.113.0",
        "cloudpickle",
        "pydantic",
        "python-dotenv",
        "yfinance",
        "pandas",
        "numpy",
        "ta",
        "httpx",
        "xmltodict",
        "lxml",
        "litellm",
        "vectorbt",
    ],
    "extra_packages": ["agents"],
    "display_name": "dontcare_0921_v2",
    "env_vars": {
        # 보안: 환경변수에서 API 키 로딩
        "GOOGLE_API_KEY": os.getenv("GOOGLE_API_KEY"),
        "DART_API_KEY": os.getenv("DART_API_KEY"),
        "GMS_API_KEY": os.getenv("GMS_API_KEY"),
        "GEMINI_MODEL": os.getenv("GEMINI_MODEL"),
        "GPT_MODEL": os.getenv("GPT_MODEL"),
        "PYTHONUNBUFFERED": "1",
        "ADK_LOG_LEVEL": "debug",
    },
}

remote = client.agent_engines.update(
    name=RESOURCE_NAME,
    agent=app,
    config=cfg,
)