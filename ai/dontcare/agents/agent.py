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

# SUB-AGENTS
from .sub_agents.data_analyst.agent import dart_agent

# PROMPTS
from . import prompts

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
    instruction=prompts.SEARCH_AGENT,
    tools=[google_search],
    output_key="search_agent_output",
)

search_tool = AgentTool(agent=search_agent)

clarifier_agent = Agent(
    name="clarifier_agent",
    model=GEMINI,
    instruction=prompts.CLIARIFY_AGENT,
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
    instruction=prompts.ROOT_AGENT,
    after_agent_callback=save_memory_callback,
    tools=[dart_tool, search_tool, clarify, tool_now_kst, PreloadMemoryTool()],
)
