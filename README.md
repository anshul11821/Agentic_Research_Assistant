Agentic Research Assistant
A multi-step AI research tool that actually thinks before it answers. Instead of throwing your question at an LLM and hoping for the best, this system breaks the process down — it searches the web, makes sense of what it finds, and then crafts a response. Built with LangGraph, LangChain, and React.

Why I built this
I wanted to understand what "agentic AI" actually means in practice — not just the buzzword, but the engineering behind it. The difference between calling an LLM directly and using a graph-based workflow is significant once you start dealing with real tasks that require multiple steps and decisions.
This project is my answer to that question. It's deliberately simple enough to understand completely, but structured in a way that scales to much more complex workflows.

How it works
When you type a query, three things happen in sequence:
1. Search — Tavily fetches the most relevant web results for your query in real time. No hallucinated facts, no outdated training data.
2. Summarize — The LLM reads the raw search results and extracts the key information relevant to your specific question.
3. Respond — A second LLM call takes that clean summary and generates a conversational, well-structured answer — with full awareness of your conversation history.
Each of these is a separate node in a LangGraph state graph. The state (your query, search results, summary, history) flows between nodes automatically. The frontend shows you exactly which step is running in real time.
User Query
    │
    ▼
┌─────────┐     ┌───────────┐     ┌─────────┐
│  Search  │────▶│ Summarize │────▶│ Respond │────▶ Answer
└─────────┘     └───────────┘     └─────────┘
  Tavily API      Qwen2.5-7B        Qwen2.5-7B

Tech stack
LayerTechnologyWhyAgent WorkflowLangGraphStateful graph execution with controllable flowLLM IntegrationLangChainTool use, prompt chaining, memoryLanguage ModelQwen2.5-7B (HuggingFace)Fast, free, reliable inferenceWeb SearchTavily APIReal-time search built for LLM pipelinesBackendFastAPIAsync Python API with minimal boilerplateFrontendReact + ViteFast dev experience, clean component model

Project structure
agentic-research-assistant/
├── backend/
│   ├── agents.py     # Node logic — search, summarize, respond
│   ├── graph.py      # LangGraph workflow definition
│   ├── main.py       # FastAPI server + conversation memory
│   └── .env          # API keys (not committed)
└── frontend/
    └── src/
        └── App.jsx   # Chat UI with step indicator

Getting started
Prerequisites

Python 3.10+
Node.js 18+
A Tavily API key (free)
A HuggingFace token with Inference Provider permissions (free)

Backend
bashcd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

pip install langchain-huggingface langchain langgraph \
            tavily-python fastapi uvicorn python-dotenv
Create a .env file in the backend folder:
envHUGGINGFACEHUB_API_TOKEN=hf_your_token_here
TAVILY_API_KEY=tvly_your_key_here
Start the server:
bashuvicorn main:app --reload
Frontend
bashcd frontend
npm install
npm run dev
Open http://localhost:5173 and start researching.

What makes this "agentic"
The short version: the system decides what to do based on state, not just a hardcoded sequence.
The graph currently runs linearly, but the architecture supports conditional branching. For example, you could add a check after the search node — if results are sparse, skip summarization and go straight to a fallback response. That kind of runtime decision-making is what separates an agent from a simple API wrapper.
python# Example of how conditional routing would work
def should_summarize(state):
    if len(state["search_results"]) < 100:
        return "respond"   # not enough content, skip summarize
    return "summarize"

graph.add_conditional_edges("search", should_summarize)

What I'd add next

Streaming responses — token-by-token output using FastAPI's Server-Sent Events so answers appear as they're generated
Conditional edges — smarter routing based on search result quality
Redis session storage — persist conversation history per user instead of in-memory
Docker setup — containerize backend and frontend for one-command deployment
Source citations — surface the URLs from Tavily results alongside the answer


Running into issues?
HuggingFace 403 error — your token needs "Write" permissions and "Make calls to Inference Providers" enabled. Regenerate it at huggingface.co/settings/tokens.
Slow responses — Qwen2.5-7B on the free tier can be slow during peak hours. This is a HuggingFace infrastructure limitation, not a code issue. If you have Ollama installed locally, swap the LLM in agents.py for ChatOllama(model="mistral").
CORS errors — make sure the frontend is running on port 5173 or 3000. Both are whitelisted in main.py.

License
MIT — do whatever you want with it.
"# Agentic_Research_Assistant" 
"# Agentic_Research_Assistant" 
"# Agentic_Research_Assistant" 
"# Agentic_Research_Assistant" 
"# Agentic_Research_Assistant" 
