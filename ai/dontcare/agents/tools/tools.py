# path
import os
from pathlib import Path
from dotenv import load_dotenv

# tools
from datetime import datetime
from zoneinfo import ZoneInfo
from google.adk.tools.preload_memory_tool import PreloadMemoryTool
import logging

# sub agents
from ..sub_agents.data_analyst.agent import dart_agent

# google adk
from google.adk.models.lite_llm import LiteLlm
from google.adk.agents import Agent
from google.adk.tools.agent_tool import AgentTool
from google.adk.tools import google_search

# prompts
from .. import prompts


# --- Setup environment variables and load .env file ---
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env", override=False)

GEMINI = os.getenv("GEMINI_MODEL")
GPT_MODEL = os.getenv("GPT_MODEL")
GPT = LiteLlm(
    model=GPT_MODEL,
    api_key=os.getenv("GMS_API_KEY"),
    api_base="https://gms.ssafy.io/gmsapi/api.openai.com/v1",
)
logger = logging.getLogger(__name__)

# --- Define Search Agent ---
search_agent = Agent(
    name="search_agent",
    model=GEMINI,
    instruction=prompts.SEARCH_AGENT,
    description="구글 검색 도구를 사용하여 사용자의 질문 의도에 맞는 최신 정보를 찾아 답변합니다.",
    tools=[google_search],
    output_key="search_agent_output",
)


# --- time zone tool ---
async def tool_now_kst(dummy: str = ""):
    """
    Get the current time in Korea Standard Time (KST).
    """
    now = datetime.now(ZoneInfo("Asia/Seoul"))
    return {
        "today": now.strftime("%Y-%m-%d"),
        "datetime": now.isoformat(),
        "year": now.year,
        "month": now.month,
        "day": now.day,
        "last_completed_fiscal_year": now.year - 1,
    }


# --- get tools ---
def get_tools():
    tools = []
    tools.append(AgentTool(agent=dart_agent))
    tools.append(AgentTool(agent=search_agent))
    tools.append(tool_now_kst)
    tools.append(PreloadMemoryTool())
    return tools
