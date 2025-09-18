from google.adk.agents import Agent
# tools
from .tools.tools import get_tools
# prompts
from . import prompts 
# --- Setup environment variables and load .env file ---
from ... import config

# tools
tools = get_tools()

dart_agent = Agent(
    name="dart_agent",
    model=config.GPT,
    instruction=prompts.DART_AGENT,
    description=prompts.DESCRIPTION,
    tools=tools,
    output_key="dart_agent_output",
)
