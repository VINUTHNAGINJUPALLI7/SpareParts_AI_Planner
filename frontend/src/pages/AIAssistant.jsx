
import { useState } from "react";
import {
  Bot,
  Send,
  User,
  Sparkles,
  Trash2,
  Loader2,
} from "lucide-react";
import { sendChatMessage } from "../services/api";

const suggestions = [
  "Which spare parts are running low?",
  "How does demand forecasting work?",
  "Which parts should I reorder?",
  "How can I reduce inventory costs?",
];

function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm SpareSense AI. Ask me anything about spare parts, inventory, maintenance, forecasting, or any other topic!",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (question = input) => {
    const message = question.trim();

    if (!message || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: message },
    ]);

    setInput("");
    setLoading(true);

    try {
      const data = await sendChatMessage(message);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Sorry, I couldn't generate a response. ${error.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! What would you like to ask me?",
      },
    ]);
  };

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <h1>AI Assistant</h1>
          <p>Ask anything. Get intelligent answers powered by Gemini.</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>
              <Bot size={20} /> SpareSense AI
            </h3>
            <span className="stock-badge healthy">
              <span className="status-dot"></span>
              AI Online
            </span>
          </div>

          <button
            className="text-button"
            onClick={clearChat}
            disabled={loading}
          >
            <Trash2 size={16} /> Clear Chat
          </button>
        </div>

        <div className="ai-chat-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`ai-message ${
                message.role === "user" ? "user-message" : "bot-message"
              }`}
            >
              <div className="ai-message-icon">
                {message.role === "user" ? (
                  <User size={18} />
                ) : (
                  <Bot size={18} />
                )}
              </div>

              <div className="ai-message-content">
                <strong>
                  {message.role === "user" ? "You" : "SpareSense AI"}
                </strong>
                <p>{message.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="ai-message bot-message">
              <div className="ai-message-icon">
                <Bot size={18} />
              </div>
              <div className="ai-message-content">
                <strong>SpareSense AI</strong>
                <p>
                  <Loader2 size={15} className="ai-loading-icon" />
                  Thinking...
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="ai-suggestions">
          <p>Try asking:</p>
          <div>
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => sendMessage(suggestion)}
                disabled={loading}
              >
                <Sparkles size={14} />
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <form
          className="ai-chat-input"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <input
            type="text"
            placeholder="Ask me anything..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
          >
            <Send size={18} />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistant;
