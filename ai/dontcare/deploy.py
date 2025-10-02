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
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT", "gen-lang-client-0695899591")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1")
STAGING_BUCKET = os.getenv("GOOGLE_CLOUD_STAGING_BUCKET", "gs://dontcare_0921_v2")
RESOURCE_NAME = os.getenv("AGENT_ENGINE_NAME", "projects/234660980134/locations/us-central1/reasoningEngines/8924186126843904000")
SERVICE_ACCOUNT = os.getenv("SERVICE_ACCOUNT", "dontcare@gen-lang-client-0695899591.iam.gserviceaccount.com")

# 🛡️ 보안: 환경변수 검증 (security_utils 모듈 사용)
try:
    from security_utils import load_and_validate_env_vars, secure_env_setup

    # 보안 설정 검증
    secure_env_setup(PROJECT_ROOT)

    # 필수 환경변수 검증
    required_env_vars = ["GOOGLE_API_KEY", "DART_API_KEY", "GMS_API_KEY"]
    validated_vars = load_and_validate_env_vars(required_env_vars)

    print(f"✅ 환경변수 로딩 및 검증 완료 - 프로젝트: {PROJECT_ID}, 위치: {LOCATION}")
    print(f"🔐 검증된 API 키: {len(validated_vars)}개")

except ImportError:
    # security_utils가 없는 경우 기본 검증
    print("⚠️ security_utils 모듈을 찾을 수 없어 기본 검증을 사용합니다")
    missing_vars = [var for var in ["GOOGLE_API_KEY", "DART_API_KEY", "GMS_API_KEY"] if not os.getenv(var)]
    if missing_vars:
        raise RuntimeError(f"필수 환경변수가 설정되지 않았습니다: {', '.join(missing_vars)}")
    print(f"환경변수 로딩 완료 - 프로젝트: {PROJECT_ID}, 위치: {LOCATION}")

except ValueError as e:
    print(f"🚨 환경변수 검증 실패: {e}")
    raise

# memory_bank_config = {
#   "customization_configs": [
#     {
#       "scope_keys": ["user_id"],
#       "memory_topics": [
#         {"managed_memory_topic": {"managed_topic_enum": "USER_PERSONAL_INFO"}},
#         {"managed_memory_topic": {"managed_topic_enum": "USER_PREFERENCES"}},

#         {"custom_memory_topic": {
#           "label": "investing_profile",
#           "description": "위험 성향, 투자 기간, 수익목표, 투자스타일(가치/모멘텀/퀀트/배당), 금기 규칙"}},

#         {"custom_memory_topic": {
#           "label": "watchlist_and_positions",
#           "description": "관심종목/보유비중/평단/목표가/손절가 및 리밸런싱 힌트"}},

#         {"custom_memory_topic": {
#           "label": "news_signal_prefs",
#           "description": "뉴스 알림 선호(키워드/테마/소스/언어/빈도/임계치, 예:M&A, SEC 조사 급등)"}},

#         {"custom_memory_topic": {
#           "label": "fundamental_lens",
#           "description": "선호 재무지표·평가 관점(ROIC, FCF, EV/EBITDA 등) 및 비교벤치마크"}},

#         {"custom_memory_topic": {
#           "label": "technical_lens",
#           "description": "차트 주기, 지표(EMA, MACD, RSI 등), 시그널 트리거 설정"}},

#         {"custom_memory_topic": {
#           "label": "backtest_habits",
#           "description": "백테스트 파라미터(슬리피지/수수료/룩백/리밸런스/벤치마크)와 선호 메트릭"}},

#         {"custom_memory_topic": {
#           "label": "hypotheses_and_findings",
#           "description": "뉴스·재무·기술·백테스트 협업 결과로 도출된 가설/인사이트/결론(단기성)"}},

#         {"custom_memory_topic": {
#           "label": "constraints_and_policies",
#           "description": "규제/제약/윤리 기준(투자 금지 섹터, 종목 비중 한도, 현금 최소 비중 등)"}},

#         {"custom_memory_topic": {
#           "label": "formatting_and_locale",
#           "description": "응답 형식(표/차트/요약/근거링크), 통화/세무 지역, 언어/톤 설정"}}
#       ],

#       # 무엇을 '기억으로 뽑는지' few-shot
#       "generate_memories_examples": [
#         {
#           "conversationSource": {"events": [
#             {"content": {"role": "user", "parts": [{"text": "난 변동성 높아도 돼. 3~5년 들고 갈 거고, 모멘텀 위주가 좋아."}]}},
#             {"content": {"role": "model", "parts": [{"text": "확인했습니다. 다음부터 모멘텀 전략을 우선 제안할게요."}]}}
#           ]},
#           "generatedMemories": [
#             {"fact": "사용자 리스크 성향: 공격적, 투자기간: 3~5년, 스타일: 모멘텀"}
#           ]
#         },
#         {
#           "conversationSource": {"events": [
#             {"content": {"role": "user", "parts": [{"text": "TSLA를 10% 보유 중이고 손절은 -12%, 목표는 +25%"}]}}
#           ]},
#           "generatedMemories": [
#             {"fact": "TSLA 보유 10%, 손절 -12%, 목표 +25%"}
#           ]
#         },
#         {
#           "conversationSource": {"events": [
#             {"content": {"role": "user", "parts": [{"text": "EMA20/50 교차만 알림 주세요. 한국어 요약+근거 링크 포함"}]}}
#           ]},
#           "generatedMemories": [
#             {"fact": "EMA20/50 골/데드크 알림 선호"},
#             {"fact": "한국어 요약+근거 링크 포함 선호"}
#           ]
#         },
#         {
#           # 저장하지 않는 예: 잡담/의미 낮음
#           "conversationSource": {"events": [
#             {"content": {"role": "user", "parts": [{"text": "ㅋㅋ 고마워요"}]}}
#           ]},
#           "generatedMemories": []
#         }
#       ]
#     }
#   ],

#   "similarity_search_config": {
#     "embedding_model": f"projects/{PROJECT_ID}/locations/{LOCATION}/publishers/google/models/gemini-embedding-001"
#   },

#   "generation_config": {
#     "model": f"projects/{PROJECT_ID}/locations/{LOCATION}/publishers/google/models/gemini-2.5-flash"
#   },

# #   "ttl_config": {
# #     "granular_ttl": {
# #       "create_ttl": "31536000s",        # 365일(사용자 직접 생성/수정 시)
# #       "generate_created_ttl": "7776000s",# 90일(처음 생성된 기억)
# #       "generate_updated_ttl": "1209600s" # 14일(갱신된 단기 기억)
# #     }
# #   }
# }


# init에 staging_bucket은 넣지 않아도 됩니다(넣어도 무방).
vertexai.init(project=PROJECT_ID, location=LOCATION)

client = vertexai.Client(project=PROJECT_ID, location=LOCATION)

app = agent_engines.AdkApp(agent=root_agent, enable_tracing=True)

print("App loaded.")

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
        # 🛡️ 보안: 환경변수에서 API 키 로딩 (하드코딩 제거)
        "GOOGLE_API_KEY": os.getenv("GOOGLE_API_KEY"),
        "DART_API_KEY": os.getenv("DART_API_KEY"),
        "GMS_API_KEY": os.getenv("GMS_API_KEY"),
        "GEMINI_MODEL": os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
        "GPT_MODEL": os.getenv("GPT_MODEL", "gpt-4o-mini"),
        "PYTHONUNBUFFERED": "1",
        "ADK_LOG_LEVEL": "debug",
    },
}

# if RESOURCE_NAME:
#     remote = client.agent_engines.update(
#         name=RESOURCE_NAME,
#         agent=app,
#         config=cfg,
#     )
#     print("Updated:", remote.resource_name)
# else:
#     remote = client.agent_engines.create(
#         agent=app,
#         config=cfg,
#     )
#     print("Created:", remote.resource_name)

# remote = client.agent_engines.create(agent=app, config=cfg)

print("Creating/Updating... (this may take 10+ minutes)")

remote = client.agent_engines.update(
    name=RESOURCE_NAME,   # 풀 리소스 이름
    agent=app,            # AdkApp(...)
    config=cfg,           # 패키지/환경 설정
)

print("updated")
# print("created")