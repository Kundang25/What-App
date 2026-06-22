"use client";

import { useState, useRef, useEffect } from "react";
import { apiPublicChat } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatWidgetProps {
  businessId: string;
  theme?: "light" | "dark";
}

export function ChatWidget({ businessId, theme = "light" }: ChatWidgetProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isDark = theme === "dark";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await apiPublicChat(businessId, {
        content: text,
        sessionId,
      });
      if (res.success && res.data) {
        setSessionId(res.data.sessionId);
        setMessages((m) => [
          ...m,
          { role: "assistant", content: res.data!.reply },
        ]);
      } else {
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            content: "Sorry, something went wrong. Please try again.",
          },
        ]);
      }
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "Unable to connect. Please try again later.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[9999] font-sans">
      {open && (
        <div
          className={`mb-3 flex h-[420px] w-[340px] flex-col overflow-hidden rounded-2xl shadow-2xl sm:w-[380px] ${
            isDark ? "bg-slate-900 text-white" : "bg-white text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between bg-indigo-600 px-4 py-3 text-white">
            <span className="font-semibold">Chat with us</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-white/80 hover:text-white"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  msg.role === "user"
                    ? "ml-auto bg-indigo-600 text-white"
                    : isDark
                      ? "bg-slate-800"
                      : "bg-slate-100"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div
                className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}
              >
                Typing...
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div
            className={`flex gap-2 border-t p-3 ${isDark ? "border-slate-700" : "border-slate-200"}`}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type a message..."
              className={`flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                isDark
                  ? "border-slate-600 bg-slate-800"
                  : "border-slate-300 bg-white"
              }`}
            />
            <button
              type="button"
              onClick={send}
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-2xl text-white shadow-lg hover:bg-indigo-700"
        aria-label="Open chat"
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}
