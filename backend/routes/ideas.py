from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from models import IdeaCreate, IdeaUpdate, IdeaResponse, IdeaLinkResponse
from db import supabase

router = APIRouter()

@router.get("/ideas", response_model=List[IdeaResponse])
def list_ideas(category: Optional[str] = None, status: Optional[str] = None):
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    query = supabase.table("ideas").select("*")
    if category:
        query = query.eq("category", category)
    if status:
        query = query.eq("status", status)
    
    response = query.order('created_at', desc=True).execute()
    return response.data

@router.post("/ideas", response_model=IdeaResponse)
def create_idea(idea: IdeaCreate):
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    response = supabase.table("ideas").insert(idea.model_dump()).execute()
    if not response.data:
        raise HTTPException(status_code=400, detail="Failed to create idea")
    return response.data[0]

@router.patch("/ideas/{idea_id}", response_model=IdeaResponse)
def update_idea(idea_id: int, idea: IdeaUpdate):
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    updates = idea.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    # Supabase handles updated_at if there's a trigger, otherwise we can set it
    from datetime import datetime
    updates['updated_at'] = datetime.utcnow().isoformat()

    response = supabase.table("ideas").update(updates).eq("id", idea_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Idea not found")
    return response.data[0]

@router.delete("/ideas/{idea_id}")
def delete_idea(idea_id: int):
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    response = supabase.table("ideas").delete().eq("id", idea_id).execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Idea not found")
    return {"status": "success"}

@router.get("/idea_links", response_model=List[IdeaLinkResponse])
def list_idea_links():
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not configured")
    response = supabase.table("idea_links").select("*").execute()
    return response.data
