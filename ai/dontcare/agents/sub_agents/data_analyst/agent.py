import os, sys
from pathlib import Path
from dotenv import load_dotenv
from google.adk.agents import Agent
from google.adk.models.lite_llm import LiteLlm
from .tools.dart_api import (
    search_company,
    list_filings,
    get_financials,
    compute_basic_ratios,
    fetch_and_analyze_financials,
)
# prompts
from . import prompts 


PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env", override=False)

GEMINI = os.getenv("GEMINI_MODEL")
GPT_MODEL = os.getenv("GPT_MODEL")
GPT =  LiteLlm(
    model=GPT_MODEL,
    api_key=os.getenv("GMS_API_KEY"),
    api_base="https://gms.ssafy.io/gmsapi/api.openai.com/v1"
)

dart_agent = Agent(
    name="dart_agent",
    model=GPT,
    instruction=prompts.DART_AGENT,
    tools=[search_company, list_filings, get_financials, compute_basic_ratios, fetch_and_analyze_financials],
    output_key="dart_agent_output",
)
