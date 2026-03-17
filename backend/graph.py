from langgraph.graph import StateGraph, END
from typing import TypedDict, List
from agents import search_node, summarize_node, respond_node


# Define the state schema — this is what flows between nodes
class AgentState(TypedDict):
    query: str
    search_results: str
    summary: str
    final_response: str
    steps: List[str]
    history: List[dict]


def build_graph():
    graph = StateGraph(AgentState)

    # Register the 3 nodes
    graph.add_node("search", search_node)
    graph.add_node("summarize", summarize_node)
    graph.add_node("respond", respond_node)

    # Define the flow: search → summarize → respond → END
    graph.set_entry_point("search")
    graph.add_edge("search", "summarize")
    graph.add_edge("summarize", "respond")
    graph.add_edge("respond", END)

    return graph.compile()


# Compile once and reuse
research_graph = build_graph()