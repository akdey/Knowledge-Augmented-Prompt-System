import asyncio
import os
import requests
from mcp.server.models import InitializationOptions
from mcp.server import NotificationOptions, Server
from mcp.server.stdio import stdio_server
import mcp.types as types
from dotenv import load_dotenv

load_dotenv()

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000/api/v1")

server = Server("knowledge-augmented-prompt-system")

@server.list_tools()
async def handle_list_tools() -> list[types.Tool]:
    """
    List available tools.
    Each tool specifies its arguments using JSON Schema.
    """
    return [
        types.Tool(
            name="enhance_prompt",
            description="Enhance a developer query with project-specific RAG context (BRDs, Architecture, UI/UX Guidelines).",
            inputSchema={
                "type": "object",
                "properties": {
                    "project_id": {
                        "type": "string",
                        "description": "The unique ID of the project to retrieve context from.",
                    },
                    "query": {
                        "type": "string",
                        "description": "The raw developer query/intent to be enhanced.",
                    },
                    "strategy": {
                        "type": "string",
                        "description": "The RAG strategy to use (standard, governance, architecture).",
                        "default": "standard"
                    }
                },
                "required": ["project_id", "query"],
            },
        )
    ]

@server.call_tool()
async def handle_call_tool(
    name: str, arguments: dict | None
) -> list[types.TextContent | types.ImageContent | types.EmbeddedResource]:
    """
    Handle tool calls.
    This is where the actual RAG enhancement happens by calling the FastAPI backend.
    """
    if name == "enhance_prompt":
        if not arguments:
            return [types.TextContent(type="text", text="Missing arguments")]

        project_id = arguments.get("project_id")
        query = arguments.get("query")
        strategy = arguments.get("strategy", "standard")

        try:
            # Call the FastAPI backend's enhancement endpoint
            response = requests.get(
                f"{API_BASE_URL}/enhance/",
                params={
                    "project_id": project_id,
                    "query": query,
                    "strategy": strategy
                },
                timeout=30
            )
            response.raise_for_status()
            data = response.json()

            enhanced_prompt = data.get("enhanced_prompt") or data.get("answer")
            
            # Extract chunks for transparency
            chunks = data.get("chunks", [])
            context_summary = "\n".join([f"- {c['metadata'].get('filename', 'doc')}: {c['content'][:100]}..." for c in chunks[:3]])

            result_text = f"### Enhanced Prompt\n\n{enhanced_prompt}\n\n"
            if context_summary:
                result_text += f"---\n**Injected Context Sources:**\n{context_summary}"

            return [
                types.TextContent(
                    type="text",
                    text=result_text
                )
            ]
        except Exception as e:
            return [
                types.TextContent(
                    type="text",
                    text=f"Error enhancing prompt: {str(e)}"
                )
            ]

    raise ValueError(f"Unknown tool: {name}")

async def main():
    # Run the server using stdin/stdout streams
    async with stdio_server() as (read_stream, write_stream):
        await server.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name="knowledge-augmented-prompt-system",
                server_version="0.1.0",
                capabilities=server.get_capabilities(
                    notification_options=NotificationOptions(),
                    experimental_capabilities={},
                ),
            ),
        )

if __name__ == "__main__":
    asyncio.run(main())
