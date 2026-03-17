from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint
from langchain_core.messages import HumanMessage, SystemMessage
from tavily import TavilyClient
from dotenv import load_dotenv
import os

load_dotenv()

# Qwen2.5-7B — fast, free, reliable on HuggingFace serverless
llm_endpoint = HuggingFaceEndpoint(
    repo_id="Qwen/Qwen2.5-7B-Instruct",
    huggingfacehub_api_token=os.getenv("HUGGINGFACEHUB_API_TOKEN"),
    task="conversational",
    max_new_tokens=512,
    temperature=0.3,
    provider="auto",
)
llm = ChatHuggingFace(llm=llm_endpoint)

# Tavily search client
tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))


def search_node(state: dict) -> dict:
    """Node 1: Search the web for relevant information."""
    query = state["query"]
    print(f"[SEARCH] Searching for: {query}")

    response = tavily.search(query=query, max_results=3)
    search_content = "\n\n".join(
        [f"Source {i+1}: {r['content']}" for i, r in enumerate(response["results"])]
    )

    return {
        **state,
        "search_results": search_content,
        "steps": state.get("steps", []) + ["search"],
    }


def summarize_node(state: dict) -> dict:
    """Node 2: Summarize key points from search results."""
    print("[SUMMARIZE] Summarizing search results...")

    messages = [
        SystemMessage(content="You are a research assistant. Be factual and concise."),
        HumanMessage(content=f"""Based on the following search results,
extract the most relevant and accurate information for the query: '{state['query']}'

Search Results:
{state['search_results']}

Provide a concise summary of the key findings.""")
    ]

    response = llm.invoke(messages)

    return {
        **state,
        "summary": response.content,
        "steps": state.get("steps", []) + ["summarize"],
    }


def respond_node(state: dict) -> dict:
    """Node 3: Generate a final structured response."""
    print("[RESPOND] Generating final response...")

    history = state.get("history", [])
    history_text = ""
    if history:
        history_text = "\n".join(
            [f"{m['role'].upper()}: {m['content']}" for m in history[-4:]]
        )
        history_text = f"\nConversation history:\n{history_text}\n"

    messages = [
        SystemMessage(content="You are a helpful research assistant. Answer clearly and conversationally."),
        HumanMessage(content=f"""{history_text}
Based on this research summary, answer the user's query.

Query: {state['query']}

Research Summary:
{state['summary']}

Answer directly, mention key facts, and keep it conversational.""")
    ]

    response = llm.invoke(messages)

    return {
        **state,
        "final_response": response.content,
        "steps": state.get("steps", []) + ["respond"],
    }