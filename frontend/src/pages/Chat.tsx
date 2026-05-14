import { useState, useRef, useEffect } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { ChatBubble } from "../components/ChatBubble";
import { sendChatMessage } from "../utils/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  product?: { title: string; price: number; image: string; store?: string };
}

const SUGGESTIONS = [
  "What's the best phone under 50,000?",
  "Find me organic groceries nearby",
  "Compare prices for air fryer",
  "What are the top-rated shoes?",
];

export function Chat() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const data = await sendChatMessage(input.trim(), sessionId);
      const aiMsg: Message = {
        role: "assistant",
        content: data.reply,
        product: data.product
          ? { title: data.product.title, price: data.product.price, image: data.product.image, store: data.product.store }
          : undefined,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: t("common.error") },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div class="flex flex-col h-[calc(100vh-4rem)] pb-16">
      {/* Header */}
      <div class="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">AI Assistant</h1>
        <p class="text-xs text-slate-400">{t("chat.disclaimer")}</p>
      </div>

      {/* Messages */}
      <div class="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && !isTyping && (
          <div class="flex flex-col items-center justify-center py-12 text-center">
            <div class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center mb-4">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">{t("chat.placeholder")}</p>
            <div class="flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => { setInput(s); inputRef.current?.focus(); }}
                  class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatBubble key={i} role={msg.role} content={msg.content} product={msg.product} />
        ))}
        {isTyping && <ChatBubble role="assistant" content="" isTyping />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div class="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div class="flex items-center gap-2">
          <button class="p-2 text-slate-400 hover:text-blue-500 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={t("chat.placeholder")}
            class="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/50"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isTyping}
            class={`p-2.5 rounded-full transition-colors ${
              input.trim() && !isTyping
                ? "bg-blue-500 text-white hover:bg-blue-600"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400"
            }`}
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <div class="flex gap-2 mt-2 overflow-x-auto scrollbar-hide">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              class="whitespace-nowrap px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full text-[10px] hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex-shrink-0"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
