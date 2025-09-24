import vertexai
from agents.agent import root_agent
from vertexai import agent_engines
from google.adk.memory import VertexAiMemoryBankService


PROJECT_ID = "gen-lang-client-0695899591"
LOCATION = "us-central1"  # For other options, see https://cloud.google.com/vertex-ai/generative-ai/docs/agent-engine/overview#supported-regions
STAGING_BUCKET = "gs://dontcare_0921_v2"
# SERVICE_ACCOUNT="dontcare@gen-lang-client-0695899591.iam.gserviceaccount.com"
# RESOURCE_NAME="projects/234660980134/locations/us-central1/reasoningEngines/6912484468292845568"
RESOURCE_NAME="projects/234660980134/locations/us-central1/reasoningEngines/8924186126843904000"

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
    "staging_bucket": STAGING_BUCKET,          # ★ 필수
    "service_account": "dontcare@gen-lang-client-0695899591.iam.gserviceaccount.com",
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
    # "requirements": "requirements.txt",
    "extra_packages": ["agents"],
    "display_name": "dontcare_0921_v2",
    "env_vars": {
        "GOOGLE_API_KEY": "AIzaSyBSRBWCBZyz0aoEXi0uT6bUR7TqPXDMeg8",
        "DART_API_KEY": "989e51a5022c49ae814e4ee2e85844e70492d119", 
        "GMS_API_KEY": "S13P22E107-a749a48a-ff00-4134-a4dc-4cc85b0722ca",
        "GEMINI_MODEL": "gemini-2.0-flash",
        "GPT_MODEL": "gpt-4o-mini",
        "PYTHONUNBUFFERED": "1",  # 버퍼링 끄고 바로바로 로그
        "ADK_LOG_LEVEL": "debug", # ADK 쪽 디버그 로그
    },
    # "context_spec": {
    #     "memory_bank_config": memory_bank_config
    # }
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