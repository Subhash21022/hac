import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict, Any
from agent import run_agent

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, Any]] = []

@router.post("/chat")
async def chat_endpoint(req: ChatRequest):
    async def event_generator():
        async for event in run_agent(req.history, req.message):
            if event["type"] == "done":
                yield "data: [DONE]\n\n"
            else:
                yield f"data: {json.dumps(event)}\n\n"
                
    return StreamingResponse(event_generator(), media_type="text/event-stream")
