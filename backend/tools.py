from db import supabase
from fastapi import HTTPException
import json

# Define Anthropic Tool Schemas
TOOLS = [
    {
        "name": "add_idea",
        "description": "Inserts a new idea into the database.",
        "input_schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "description": "The title of the idea."},
                "description": {"type": "string", "description": "Optional detailed description."},
                "category": {"type": "string", "description": "Category for the idea, e.g. 'Project', 'Blog Post'."}
            },
            "required": ["title", "category"]
        }
    },
    {
        "name": "list_ideas",
        "description": "Queries ideas, optionally filtered by category or status.",
        "input_schema": {
            "type": "object",
            "properties": {
                "category": {"type": "string", "description": "Optional category filter."},
                "status": {"type": "string", "description": "Optional status filter (e.g., 'draft', 'active')."}
            }
        }
    },
    {
        "name": "update_idea",
        "description": "Patches fields on an existing idea.",
        "input_schema": {
            "type": "object",
            "properties": {
                "id": {"type": "integer", "description": "ID of the idea to update."},
                "updates": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string"},
                        "description": {"type": "string"},
                        "category": {"type": "string"},
                        "status": {"type": "string"}
                    }
                }
            },
            "required": ["id", "updates"]
        }
    },
    {
        "name": "delete_idea",
        "description": "Deletes an idea. YOU MUST FIRST ASK THE USER 'Are you sure you want to delete <title>?' IN NATURAL LANGUAGE and wait for explicit confirmation in the next turn before calling this tool.",
        "input_schema": {
            "type": "object",
            "properties": {
                "id": {"type": "integer", "description": "ID of the idea to delete."}
            },
            "required": ["id"]
        }
    },
    {
        "name": "link_ideas",
        "description": "Creates a link between two ideas. The reason MUST contain your own genuine explanation of why you believe these ideas are related (one sentence).",
        "input_schema": {
            "type": "object",
            "properties": {
                "idea_id_1": {"type": "integer", "description": "ID of the first idea."},
                "idea_id_2": {"type": "integer", "description": "ID of the second idea."},
                "relationship": {"type": "string", "description": "Nature of the relationship, e.g., 'relates-to'."},
                "reason": {"type": "string", "description": "Your generated genuine one-sentence explanation for linking them."}
            },
            "required": ["idea_id_1", "idea_id_2", "relationship", "reason"]
        }
    },
    {
        "name": "query_ideas",
        "description": "For free-form queries (e.g. counting ideas, filtering by conditions not covered by list_ideas). Returns aggregate or specific info.",
        "input_schema": {
            "type": "object",
            "properties": {
                "question": {"type": "string", "description": "The natural language question to answer from the DB."}
            },
            "required": ["question"]
        }
    }
]

# Tool Handler Functions
def execute_tool(tool_name: str, tool_args: dict):
    if not supabase:
        return {"error": "Database not configured"}
        
    try:
        if tool_name == "add_idea":
            resp = supabase.table("ideas").insert(tool_args).execute()
            return {"result": "success", "data": resp.data[0]}
            
        elif tool_name == "list_ideas":
            query = supabase.table("ideas").select("*")
            if "category" in tool_args and tool_args["category"]:
                query = query.eq("category", tool_args["category"])
            if "status" in tool_args and tool_args["status"]:
                query = query.eq("status", tool_args["status"])
            resp = query.execute()
            return {"result": "success", "data": resp.data}
            
        elif tool_name == "update_idea":
            idea_id = tool_args["id"]
            updates = tool_args["updates"]
            from datetime import datetime
            updates['updated_at'] = datetime.utcnow().isoformat()
            resp = supabase.table("ideas").update(updates).eq("id", idea_id).execute()
            if not resp.data:
                 return {"error": "Idea not found"}
            return {"result": "success", "data": resp.data[0]}
            
        elif tool_name == "delete_idea":
            idea_id = tool_args["id"]
            resp = supabase.table("ideas").delete().eq("id", idea_id).execute()
            if not resp.data:
                 return {"error": "Idea not found"}
            return {"result": "success", "deleted_id": idea_id}
            
        elif tool_name == "link_ideas":
            resp = supabase.table("idea_links").insert(tool_args).execute()
            return {"result": "success", "data": resp.data[0]}
            
        elif tool_name == "query_ideas":
            # For this simple implementation, we just pull all ideas and do a basic format so the agent can answer
            # In a more robust setup, we might translate to SQL, but since we have limited time,
            # pulling all and returning stringified context is reliable for small datasets.
            resp = supabase.table("ideas").select("*").execute()
            return {"result": "success", "context": resp.data}
            
        else:
            return {"error": f"Unknown tool {tool_name}"}
    except Exception as e:
        return {"error": str(e)}
