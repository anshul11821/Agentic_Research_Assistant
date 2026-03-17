import { useState, useRef, useEffect } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendQuery = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setSteps([]);

    try {
      const res = await axios.post(`${API_URL}/research`, { query: input });
      const { response, steps: agentSteps } = res.data;

      setSteps(agentSteps);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "error", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    await axios.delete(`${API_URL}/history`);
    setMessages([]);
    setSteps([]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendQuery();
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🔍 Agentic Research Assistant</h1>
          <p style={styles.subtitle}>Powered by LangGraph · LangChain · Qwen2.5</p>
        </div>
        <button onClick={clearChat} style={styles.clearBtn}>
          Clear Chat
        </button>
      </div>

      {/* Agent Steps Indicator */}
      {(loading || steps.length > 0) && (
        <div style={styles.stepsBar}>
          {["search", "summarize", "respond"].map((step, i) => {
            const done = steps.includes(step);
            const active = loading && !done && steps.length === i;
            return (
              <div key={step} style={styles.stepItem}>
                <div
                  style={{
                    ...styles.stepDot,
                    background: done ? "#22c55e" : active ? "#f59e0b" : "#334155",
                  }}
                />
                <span
                  style={{
                    ...styles.stepLabel,
                    color: done ? "#22c55e" : active ? "#f59e0b" : "#64748b",
                  }}
                >
                  {step.charAt(0).toUpperCase() + step.slice(1)}
                  {active && "..."}
                </span>
                {i < 2 && <div style={styles.stepLine} />}
              </div>
            );
          })}
        </div>
      )}

      {/* Messages */}
      <div style={styles.chatArea}>
        {messages.length === 0 && (
          <div style={styles.emptyState}>
            <p style={styles.emptyIcon}>🧠</p>
            <p style={styles.emptyText}>Ask me anything — I'll search the web and research it for you.</p>
            <div style={styles.suggestions}>
              {["What is LangGraph?", "Latest AI trends 2026", "How does RAG work?"].map((s) => (
                <button key={s} style={styles.suggestionBtn} onClick={() => setInput(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.messageBubble,
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              background:
                msg.role === "user"
                  ? "#2563eb"
                  : msg.role === "error"
                  ? "#7f1d1d"
                  : "#1e293b",
              borderRadius:
                msg.role === "user"
                  ? "18px 18px 4px 18px"
                  : "18px 18px 18px 4px",
            }}
          >
            {msg.role !== "user" && (
              <p style={styles.roleLabel}>
                {msg.role === "assistant" ? "🤖 Assistant" : "⚠️ Error"}
              </p>
            )}
            <p style={styles.messageText}>{msg.content}</p>
          </div>
        ))}

        {loading && (
          <div style={{ ...styles.messageBubble, alignSelf: "flex-start", background: "#1e293b" }}>
            <p style={styles.roleLabel}>🤖 Assistant</p>
            <div style={styles.typingDots}>
              <span style={{ ...styles.dot, animationDelay: "0ms" }} />
              <span style={{ ...styles.dot, animationDelay: "200ms" }} />
              <span style={{ ...styles.dot, animationDelay: "400ms" }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <textarea
          style={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything... (Enter to send)"
          rows={1}
        />
        <button
          onClick={sendQuery}
          disabled={loading || !input.trim()}
          style={{
            ...styles.sendBtn,
            opacity: loading || !input.trim() ? 0.5 : 1,
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "..." : "→"}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", height: "100vh", background: "#0f172a", color: "#f1f5f9", fontFamily: "'Segoe UI', sans-serif" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #1e293b" },
  title: { margin: 0, fontSize: "20px", fontWeight: 700, color: "#f1f5f9" },
  subtitle: { margin: "4px 0 0", fontSize: "12px", color: "#64748b" },
  clearBtn: { padding: "8px 16px", background: "transparent", border: "1px solid #334155", borderRadius: "8px", color: "#94a3b8", cursor: "pointer", fontSize: "13px" },
  stepsBar: { display: "flex", alignItems: "center", justifyContent: "center", gap: "0", padding: "12px 24px", background: "#0f172a", borderBottom: "1px solid #1e293b" },
  stepItem: { display: "flex", alignItems: "center", gap: "6px" },
  stepDot: { width: "10px", height: "10px", borderRadius: "50%", transition: "background 0.3s" },
  stepLabel: { fontSize: "12px", fontWeight: 500, transition: "color 0.3s" },
  stepLine: { width: "40px", height: "1px", background: "#334155", margin: "0 6px" },
  chatArea: { flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" },
  emptyState: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, gap: "12px", opacity: 0.7 },
  emptyIcon: { fontSize: "48px", margin: 0 },
  emptyText: { fontSize: "15px", color: "#94a3b8", textAlign: "center", margin: 0 },
  suggestions: { display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", marginTop: "8px" },
  suggestionBtn: { padding: "8px 14px", background: "#1e293b", border: "1px solid #334155", borderRadius: "20px", color: "#94a3b8", cursor: "pointer", fontSize: "13px" },
  messageBubble: { maxWidth: "75%", padding: "12px 16px", borderRadius: "18px", display: "flex", flexDirection: "column", gap: "4px" },
  roleLabel: { margin: 0, fontSize: "11px", color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" },
  messageText: { margin: 0, fontSize: "14px", lineHeight: "1.6", whiteSpace: "pre-wrap" },
  typingDots: { display: "flex", gap: "4px", padding: "4px 0" },
  dot: { width: "8px", height: "8px", borderRadius: "50%", background: "#64748b", animation: "bounce 1s infinite" },
  inputArea: { padding: "16px 24px", borderTop: "1px solid #1e293b", display: "flex", gap: "12px", alignItems: "flex-end" },
  textarea: { flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "12px 16px", color: "#f1f5f9", fontSize: "14px", resize: "none", outline: "none", fontFamily: "inherit", lineHeight: "1.5" },
  sendBtn: { width: "44px", height: "44px", background: "#2563eb", border: "none", borderRadius: "12px", color: "white", fontSize: "20px", display: "flex", alignItems: "center", justifyContent: "center" },
};