from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from graph import research_graph

app = FastAPI()

# Allow React frontend to talk to this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory conversation history (per session for now)
conversation_history: List[dict] = []


class QueryRequest(BaseModel):
    query: str


@app.post("/research")
async def research(request: QueryRequest):
    global conversation_history

    # Run the LangGraph pipeline
    result = research_graph.invoke({
        "query": request.query,
        "search_results": "",
        "summary": "",
        "final_response": "",
        "steps": [],
        "history": conversation_history,
    })

    # Save to conversation memory
    conversation_history.append({"role": "user", "content": request.query})
    conversation_history.append({"role": "assistant", "content": result["final_response"]})

    # Keep last 10 exchanges only
    if len(conversation_history) > 20:
        conversation_history = conversation_history[-20:]

    return {
        "response": result["final_response"],
        "steps": result["steps"],
        "summary": result["summary"],
    }


@app.delete("/history")
async def clear_history():
    global conversation_history
    conversation_history = []
    return {"message": "History cleared"}


@app.get("/health")
async def health():
    return {"status": "ok"}