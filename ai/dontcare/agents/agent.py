from google.adk.agents import Agent
from google.adk.tools.agent_tool import AgentTool
from google.adk.models.lite_llm import LiteLlm

# tools
from .tools.tools import get_tools
from .tools.callback import get_callback_tools

# prompts
from . import prompts

# --- Setup environment variables and load .env file ---
from . import config

# --- get tools ---
tools = get_tools()
callback = get_callback_tools()

# --- Define Root Agent ---
root_agent = Agent(
    name="root_agent",
    model=config.GPT,
    instruction=prompts.ROOT_AGENT,
    after_agent_callback=callback,
    tools=tools,
)
