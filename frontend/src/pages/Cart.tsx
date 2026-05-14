import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useCartStore } from "../stores/cartStore";
import { formatPrice } from "../utils/formatters";

export function Cart() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { items, removeItem, updateQuantity, clearCart, total } = useCartStore();

  if (items.length === 0) {
    return (
      <div class="flex flex-col items-center justify-center min-h-[70vh] pb-20 px-4">
        <svg class="w-24 h-24 text-slate-300 dark:text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
        </svg>
        <p class="text-slate-500 dark:text-slate-400 text-sm mb-4">{t("cart.empty")}</p>
        <button
          onClick={() => setLocation("/search")}
          class="px-6 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors"
        >
          {t("search.placeholder")}
        </button>
      </div>
    );
  }

  return (
    <div class="pb-32 px-4 pt-4">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">
          {t("nav.cart")} ({items.length})
        </h1>
        <button
          onClick={clearCart}
          class="text-sm text-red-500 font-medium hover:text-red-600"
        >
          {t("cart.clear")}
        </button>
      </div>

      <div class="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            class="flex gap-3 bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700"
          >
            <img
              src={item.image}
              alt={item.title}
              class="w-20 h-20 rounded-lg object-cover bg-slate-100 dark:bg-slate-700 flex-shrink-0"
            />
            <div class="flex-1 min-w-0">
              <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">{item.title}</h3>
              {item.store && <p class="text-xs text-slate-400 mt-0.5">{item.store}</p>}
              <p class="text-base font-bold text-blue-500 mt-1">{formatPrice(item.price)}</p>
              <div class="flex items-center gap-2 mt-2">
                <div class="flex items-center border border-slate-200 dark:border-slate-600 rounded-lg overflow-hidden">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    class="px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                  >
                    -
                  </button>
                  <span class="px-3 py-1 text-sm font-medium text-slate-800 dark:text-slate-100 border-x border-slate-200 dark:border-slate-600 min-w-[32px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    class="px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  class="p-1.5 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout Footer */}
      <div class="fixed bottom-16 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700">
        <div class="max-w-lg mx-auto">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm text-slate-500 dark:text-slate-400">{t("cart.total")}</span>
            <span class="text-xl font-bold text-slate-800 dark:text-slate-100">{formatPrice(total())}</span>
          </div>
          <button class="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 active:bg-blue-700 transition-colors">
            {t("cart.checkout")}
          </button>
        </div>
      </div>
    </div>
  );
}
