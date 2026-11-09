from typing import Optional, List, Dict, Any
from fastapi import APIRouter
from pydantic import BaseModel
from app.agent.loop import run_agent_loop

router = APIRouter(tags=["AI Agent & Tool Proposals"])

class AgentRunRequest(BaseModel):
    prompt: Optional[str] = None
    goal: Optional[str] = None
    user_id: Optional[str] = None
    conversation_id: Optional[str] = None
    city: Optional[str] = "Bangalore"

    def get_prompt(self) -> str:
        return self.prompt or self.goal or ""

class AgentRunResponse(BaseModel):
    reply: str
    proposal: Optional[Dict[str, Any]] = None
    tool_calls_executed: List[Dict[str, Any]] = []
    steps: int
    trace_id: str

@router.post("/agent/run", response_model=AgentRunResponse)
@router.post("/ai/agent/run", response_model=AgentRunResponse)
@router.post("/api/v1/agent/run", response_model=AgentRunResponse)
async def execute_agent(req: AgentRunRequest):
    result = await run_agent_loop(
        user_prompt=req.get_prompt(),
        user_id=req.user_id,
        conversation_id=req.conversation_id,
        city_hint=req.city
    )
    return AgentRunResponse(**result.to_dict())
