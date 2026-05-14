import { useTranslation } from "react-i18next";
import { formatPrice } from "../utils/formatters";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  product?: {
    title: string;
    price: number;
    image: string;
    store?: string;
  };
  isTyping?: boolean;
}

export function ChatBubble({ role, content, product, isTyping }: ChatBubbleProps) {
  const { i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const isUser = role === "user";

  return (
    <div class={`flex gap-2 ${isUser ? "flex-row-reverse" : ""} ${isRtl && !isUser ? "flex-row-reverse" : ""}`}>
      {!isUser && (
        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center flex-shrink-0">
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      )}
      <div class={`max-w-[80%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        {isTyping ? (
          <div class="bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3">
            <div class="flex gap-1">
              <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0ms" />
              <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 150ms" />
              <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 300ms" />
            </div>
          </div>
        ) : (
          <div
            class={`px-4 py-2.5 text-sm leading-relaxed ${
              isUser
                ? "bg-blue-500 text-white rounded-2xl rounded-br-md"
                : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-2xl rounded-bl-md"
            }`}
          >
            {content}
          </div>
        )}
        {product && (
          <div class="mt-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden w-56 shadow-sm">
            <img src={product.image} alt={product.title} class="w-full h-28 object-cover" />
            <div class="p-2.5">
              <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-100">{product.title}</h4>
              {product.store && <p class="text-xs text-slate-400">{product.store}</p>}
              <p class="text-base font-bold text-blue-500 mt-1">{formatPrice(product.price)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
