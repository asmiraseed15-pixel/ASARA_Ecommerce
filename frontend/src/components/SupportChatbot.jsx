
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  Bot,
  X,
  Send,
  MessageCircle,
  Sparkles,
  User,
  RotateCcw,
  Headphones,
} from "lucide-react";

import "./SupportChatbot.css";

const API_URL = "http://127.0.0.1:8000/api/ai/chat/";

const QUICK_QUESTIONS = [
  "What products do you have?",
  "Show me current offers",
  "Recommend the best products",
  "How can I request a refund?",
];

const createWelcomeMessage = () => ({
  id: Date.now(),
  role: "assistant",
  content:
    "Hello! 👋 Welcome to ASARA.\n\nI'm your AI shopping assistant. I can help you explore products, check offers, get recommendations and understand order, delivery and refund support.\n\nHow can I help you today?",
});

function SupportChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    createWelcomeMessage(),
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 250);
    }
  }, [isOpen]);

  const sendMessage = async (text = message) => {
    const userMessage = text.trim();

    if (!userMessage || isLoading) return;

    const newUserMessage = {
      id: Date.now(),
      role: "user",
      content: userMessage,
    };

    setMessages((previous) => [
      ...previous,
      newUserMessage,
    ]);

    setMessage("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to connect to ASARA support."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      console.error("ASARA chatbot error:", err);

      setError(
        "Sorry, I couldn't connect right now. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const handleReset = () => {
    setMessages([createWelcomeMessage()]);
    setMessage("");
    setError("");
  };

  return (
    <div className="asara-chatbot-root">

      {/* FLOATING CHAT BUTTON */}

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            className="asara-chatbot-launcher"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Open ASARA AI Support"
          >
            <MessageCircle size={27} />

            <span className="asara-chatbot-launcher-dot" />

            <span className="asara-chatbot-launcher-tooltip">
              Chat with ASARA AI
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* CHAT WINDOW */}

      <AnimatePresence>
        {isOpen && (
          <motion.section
            className="asara-chatbot-window"
            initial={{ opacity: 0, y: 35, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            aria-label="ASARA AI customer support"
          >

            {/* HEADER */}

            <div className="asara-chatbot-header">

              <div className="asara-chatbot-header-brand">

                <div className="asara-chatbot-avatar">
                  <Bot size={23} />
                  <span />
                </div>

                <div>
                  <h3>ASARA Assistant</h3>

                  <p>
                    <span className="asara-chatbot-online-dot" />
                    AI Shopping Support
                  </p>
                </div>

              </div>

              <div className="asara-chatbot-header-actions">

                <button
                  type="button"
                  onClick={handleReset}
                  title="Start a new conversation"
                  aria-label="Reset conversation"
                >
                  <RotateCcw size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chatbot"
                >
                  <X size={21} />
                </button>

              </div>

            </div>

            {/* CHAT BODY */}

            <div className="asara-chatbot-body">

              <div className="asara-chatbot-welcome-label">
                <Sparkles size={13} />
                YOUR PERSONAL SHOPPING ASSISTANT
              </div>

              {messages.map((item) => (

                <div
                  key={item.id}
                  className={`asara-chat-message ${
                    item.role === "user"
                      ? "asara-chat-message-user"
                      : "asara-chat-message-bot"
                  }`}
                >

                  {item.role === "assistant" && (
                    <div className="asara-chat-message-avatar">
                      <Bot size={15} />
                    </div>
                  )}

                  <div className="asara-chat-message-content">
                    <div className="asara-chat-message-bubble">
                      {item.content}
                    </div>
                  </div>

                  {item.role === "user" && (
                    <div className="asara-chat-message-avatar asara-user-avatar">
                      <User size={15} />
                    </div>
                  )}

                </div>

              ))}

              {/* QUICK QUESTIONS */}

              {messages.length === 1 && !isLoading && (
                <div className="asara-chatbot-quick-questions">

                  <p>Explore what I can help with</p>

                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      type="button"
                      key={question}
                      onClick={() => sendMessage(question)}
                    >
                      {question}
                    </button>
                  ))}

                </div>
              )}

              {/* TYPING INDICATOR */}

              {isLoading && (
                <div className="asara-chat-message asara-chat-message-bot">

                  <div className="asara-chat-message-avatar">
                    <Bot size={15} />
                  </div>

                  <div className="asara-chat-typing">
                    <span />
                    <span />
                    <span />
                  </div>

                </div>
              )}

              {error && (
                <div className="asara-chatbot-error">
                  {error}
                </div>
              )}

              <div ref={messagesEndRef} />

            </div>

            {/* FOOTER / MESSAGE INPUT */}

            <div className="asara-chatbot-footer">

              <form
                className="asara-chatbot-input-area"
                onSubmit={handleSubmit}
              >

                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Ask anything about ASARA..."
                  disabled={isLoading}
                  maxLength={2000}
                  autoComplete="off"
                />

                <button
                  type="submit"
                  disabled={!message.trim() || isLoading}
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>

              </form>

              <div className="asara-chatbot-footer-note">
                <Headphones size={12} />
                Powered by ASARA AI · English · தமிழ் · Tanglish
              </div>

            </div>

          </motion.section>
        )}
      </AnimatePresence>

    </div>
  );
}

export default SupportChatbot;
