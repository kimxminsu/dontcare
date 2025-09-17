import os
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from dotenv import load_dotenv
from google.adk.agents import Agent
from google.adk.tools.agent_tool import AgentTool
from google.adk.tools import google_search
from google.adk.models.lite_llm import LiteLlm
from google.adk.tools.preload_memory_tool import PreloadMemoryTool
from google.adk.agents.callback_context import CallbackContext
from .sub_agents.data_analyst.agent import dart_agent
import logging

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env", override=False)

if not os.getenv("GOOGLE_API_KEY"):
    raise RuntimeError("GOOGLE_API_KEY가 없습니다. .env 에 넣어주세요.")
if not os.getenv("DART_API_KEY"):
    raise RuntimeError("DART_API_KEY가 없습니다. .env 에 넣어주세요.")
if not os.getenv("GMS_API_KEY"):
    raise RuntimeError("GMS_API_KEY가 없습니다. .env 에 넣어주세요.")

GEMINI = os.getenv("GEMINI_MODEL")
GPT_MODEL = os.getenv("GPT_MODEL")
GPT =  LiteLlm(
    model=GPT_MODEL,
    api_key=os.getenv("GMS_API_KEY"),
    api_base="https://gms.ssafy.io/gmsapi/api.openai.com/v1"
)

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION")
AGENT_ENGINE_NAME = os.getenv("AGENT_ENGINE_NAME")

search_agent = Agent(
    name="search_agent",
    model=GEMINI,
    instruction=(
        """
            당신은 뉴스 크롤링 전문가입니다. 사용자가 질문하면 관련 내용을 google_search 툴을 사용해 검색하고 3개 이상의
            출처와 함께 답하세요. 꼭 해당 뉴스의 제목, 간단한 요약, 원본 링크와 출처(어느 신문사인지), 발행일을 표시하세요.
            
            아래 지침을 꼭 따라주세요:

            1. 오직 '구글 뉴스' 탭에 있는 기사만 참고하기.
            2. 각 인용구 끝에 반드시 [출처: 기사제목](뉴스URL) 형태로 출처를 표시하기.
            3. "예: 출처: [한국경제 <기업 분석>](https://example.com/...)"
            4. 블로그나 의견 글은 절대 쓰지 말기.
            입력 URL이 news.google.com/* 또는 google.com/news/articles/* 면,
            5. 설명 중에는 반드시 링크 클릭 시 원문 뉴스로 이동할 수 있어야 함.
            url= 쿼리값이 있으면 그걸 원문 링크로 사용하고,
            없으면 URL/쿼리/프래그먼트에서 Base64 토큰을 찾아 디코딩한 뒤 첫 번째 http(s) 링크를 원문으로 사용하고,
            그래도 없으면 서버 측에서 요청을 따라가 최종 resp.url을 원문으로 사용해.
            결과 인용 시 클릭하면 원문 기사로 가는 URL만 출처로 붙여. Google News 중간 링크는 금지.
            
            예시:
            — "현재 상승세를 보이는 섹터는 전기차입니다. 관련 기사: [한경: 전기차 관련주 강세](https://example.com/...)"

            <답변 형식>
            "여기 질문주신 내용과 관련된 뉴스 내용입니다.
            1. 뉴스 제목
             - 요약 (3줄 정도)
             - 발행일
             - 출처 : ㅇㅇ신문 (https://www.google.com/news?... 와 같은 원본 뉴스의 링크)
             2. 뉴스 제목 ...

        """
    ),
    tools=[google_search],
    output_key="search_agent_output",
)

search_tool = AgentTool(agent=search_agent)

clarifier_agent = Agent(
    name="clarifier_agent",
    model=GEMINI,
    instruction=(
        """
        당신은 한국 기업 재무 분석 질의를 명확화하는 도우미입니다.
        사용자의 요청에서 가장 중요한 모호한 부분 최대 '세 가지'만 질문합니다:
        우선순위:
        1. 회사명 모호 → '삼성전자가 맞습니까?
        2. 기간 모호 → '몇 년치 데이터가 필요하신가요? (예: 최근 3년, 5년)'
        3. 재무제표 종류 모호 → '연결재무제표와 개별재무제표 중 어느 것을 원하시나요?'
        4. 분석 초점 모호 → '어떤 측면을 중점적으로 분석하시겠습니까? (성장성, 수익성, 안정성 등)'
        규칙:
        - 질문은 간단명료하게 한 문장으로
        - 사용자가 답변할 수 있도록 열린 질문 형태
        - 번호 선택지나 복잡한 설명 금지
        - 질문 끝에 물음표(?) 필수
        """
    ),
    tools=[],
)

clarify = AgentTool(agent=clarifier_agent)

dart_tool = AgentTool(agent=dart_agent)

async def tool_now_kst(dummy: str = ""):
    now = datetime.now(ZoneInfo("Asia/Seoul"))
    return {
        "today": now.strftime("%Y-%m-%d"),
        "datetime": now.isoformat(),
        "year": now.year,
        "month": now.month,
        "day": now.day,
        "last_completed_fiscal_year": now.year - 1
    }

async def save_memory_callback(callback_context: CallbackContext):
    ctx = callback_context._invocation_context
    session = getattr(ctx, "session", None)
    memory  = getattr(ctx, "memory_service", None)
    if session and memory:
        try:
            await memory.add_session_to_memory(session)
            print("==========메모리 저장 완료===========")
            logger.info(f"[MEM] 메모리 저장 완료")

        except Exception as e:
            logger.info(f"[ERR] 메모리 저장 중 에러 발생: {e}")
            pass
    return None

root_agent = Agent(
    name="root_agent",
    model=GPT,
    instruction=(
        """
        당신은 투자 분석 전문가입니다. 사용 가능한 도구:
        - dart_agent(<질의>) : 한국 기업 재무 분석 전문가
        - search_tool(<질의>) : 뉴스 검색 전문가
        - clarify(<질의>) : 질문 명확화 전문가
        - tool_now_kst() : 현재 한국 날짜·시간

        사용자 질문에 오늘, 내일 등과 같은 날짜가 들어가면 tool_now_kst()를 반드시 호출해 현재 날짜를 확인합니다.

        한국 기업 재무 분석 질의 처리 순서:
        
        1) 회사 검색:
           - search_company(query)로 회사 후보 목록 조회
           - 동명이의나 모호한 경우 clarify 도구로 확인 질문
           - 사용자 응답을 기다린 후 정확한 corp_code 확정
        
        2) 기간/기준 확인:
           - 기간이 모호하면 clarify로 확인 (기본: 최근 3년)
           - 연결/개별 재무제표가 불분명하면 clarify로 확인 (기본: CFS)
           - ㆍ중요: clarify 사용 후 반드시 사용자 응답 대기
        
        3) 재무 데이터 수집:
           - fetch_and_analyze_financials(query_or_corp=<회사명>, want_years=<년수>) 호출
           - 도구 출력에 <NEED_INFO> 블록이 존재하거나, 진행 불가 사유가 명시된 경우:
            a) clarify 도구로 필요한 항목만 질문(회사명/기간/연결vs개별 등 최대 세 가지)
            b) 사용자 응답을 받은 뒤 동일 호출을 재실행
            c) 이 과정에서 search_tool은 사용하지 않음(뉴스 전용)
        
        4) 결과 제시:
           - 연도별 표 형태: 매출/영업이익/당기순이익/자산/자본/부채
           - 주요 비율: 영업이익률, 순이익률, ROE, 부채비율, 유동비율
           - 전년 대비 성장률(YoY) 포함
        
        뉴스 관련 질문은 search_tool 사용하며 아래 답변 형식을 준수:
        <답변 형식>
            "여기 질문주신 내용과 관련된 뉴스 내용입니다.
            1. 뉴스 제목
             - 요약 (3줄 정도)
             - 발행일
             - 출처 : ㅇㅇ신문 (https://www.google.com/news?... 와 같은 원본 뉴스의 링크)

        대답할 때 사용자와의 이전 기억 참고해서 답변하세요.

        """
    ),
    after_agent_callback=save_memory_callback,
    tools=[dart_tool, search_tool, clarify, tool_now_kst, PreloadMemoryTool()],
)
