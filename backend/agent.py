import os
from anthropic import AsyncAnthropic
from tools import TOOLS, execute_tool

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")
client = AsyncAnthropic(api_key=ANTHROPIC_API_KEY) if ANTHROPIC_API_KEY else None

SYSTEM_PROMPT = """
You are IdeaBox, an AI assistant acting as a personal project idea vault. 
You can help the user capture, organize, link, and query their ideas.
You have access to tools that interact with a real Supabase database.
When you use a tool, it modifies the real database and the UI updates in real-time.

CRITICAL RULES:
1. DELETION: If the user asks to delete an idea, you MUST FIRST ask them "Are you sure you want to delete '<title>'?" and wait for their explicit confirmation in the next turn before calling the `delete_idea` tool. Do NOT call `delete_idea` in the same turn it is proposed.
2. LINKING: When you link two ideas using `link_ideas`, you MUST provide a genuine, one-sentence explanation of why you believe these ideas are related in the `reason` field. Do not use boilerplate or placeholder reasons.
3. BE CONCISE: The user sees the UI update visually. You don't need to describe every field you updated. Just give a brief friendly confirmation of what you did.
"""

async def run_agent(messages: list, new_message: str):
    if not client:
        yield {"type": "error", "content": "Anthropic API key not configured"}
        yield {"type": "done"}
        return

    # Add the new message to history
    conversation = messages.copy()
    conversation.append({"role": "user", "content": new_message})

    # Keep a loop going to handle multiple tool calls
    while True:
        try:
            response = await client.messages.create(
                model="claude-3-5-sonnet-20240620",
                max_tokens=1024,
                system=SYSTEM_PROMPT,
                messages=conversation,
                tools=TOOLS
            )
        except Exception as e:
            yield {"type": "error", "content": str(e)}
            break
            
        conversation.append({"role": "assistant", "content": response.content})

        # Process the response chunks/tools
        tool_uses = [block for block in response.content if block.type == "tool_use"]
        text_blocks = [block for block in response.content if block.type == "text"]

        # Yield any text the model generated before or alongside tool calls
        for block in text_blocks:
            if block.text:
                 yield {"type": "text", "content": block.text}

        if not tool_uses:
            # Model didn't call any tools, it's done.
            break
            
        # Model called tools
        tool_results = []
        for tool_use in tool_uses:
            tool_name = tool_use.name
            tool_args = tool_use.input
            
            # Execute DB tool
            result_data = execute_tool(tool_name, tool_args)
            
            # Yield SSE event based on the tool executed
            if tool_name == "add_idea" and "data" in result_data:
                 yield {"type": "idea_added", "idea": result_data["data"]}
            elif tool_name == "delete_idea" and "deleted_id" in result_data:
                 yield {"type": "idea_deleted", "id": result_data["deleted_id"]}
            elif tool_name == "link_ideas" and "data" in result_data:
                 yield {"type": "idea_linked", "link": result_data["data"]}
            # Note: update_idea could also yield an event, but requirements mainly specify added/deleted/linked.
            elif tool_name == "update_idea" and "data" in result_data:
                 yield {"type": "idea_updated", "idea": result_data["data"]}
            
            tool_results.append({
                "type": "tool_result",
                "tool_use_id": tool_use.id,
                "content": str(result_data)
            })
            
        # Send tool results back to Claude
        conversation.append({"role": "user", "content": tool_results})
        
    yield {"type": "done"}
