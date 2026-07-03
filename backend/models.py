from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class IdeaBase(BaseModel):
    title: str
    description: Optional[str] = ""
    category: str
    status: Optional[str] = "draft"

class IdeaCreate(IdeaBase):
    pass

class IdeaUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None

class IdeaResponse(IdeaBase):
    id: int
    created_at: datetime
    updated_at: datetime

class IdeaLinkCreate(BaseModel):
    idea_id_1: int
    idea_id_2: int
    relationship: str
    reason: Optional[str] = None

class IdeaLinkResponse(IdeaLinkCreate):
    id: int
    created_at: datetime
