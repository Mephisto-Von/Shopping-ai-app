import { useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { formatPrice, formatDate } from "../utils/formatters";

const MOCK_ORDERS = [
  { id: "ORD-001", date: "2026-05-01", status: "delivered", total: 5499, items: 3, store: "TechMart" },
  { id: "ORD-002", date: "2026-04-28", status: "shipped", total: 1299, items: 1, store: "Baby World" },
  { id: "ORD-003", date: "2026-04-25", status: "delivered", total: 2399, items: 2, store: "Fresh Foods" },
  { id: "ORD-004", date: "2026-04-20", status: "cancelled", total: 8499, items: 1, store: "ElectroZone" },
  { id: "ORD-005", date: "2026-04-15", status: "delivered", total: 3500, items: 4, store: "General Store" },
];

const STATUS_STYLES: Record<string, string> = {
  delivered: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
  shipped: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  pending: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  cancelled: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
};

export function OrderHistory() {
  const { t } = useTranslation();
  const [orders] = useState(MOCK_ORDERS);

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-2">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("orders.title")}</h1>
        <p class="text-sm text-slate-400 mt-1">{t("orders.subtitle")}</p>
      </div>

      {orders.length === 0 ? (
        <div class="flex flex-col items-center justify-center py-20">
          <div class="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p class="text-slate-500 dark:text-slate-400">{t("orders.empty")}</p>
        </div>
      ) : (
        <div class="mx-4 space-y-3">
          {orders.map((order) => (
            <div key={order.id} class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <div class="flex justify-between items-start mb-2">
                <div>
                  <p class="font-semibold text-sm text-slate-800 dark:text-slate-100">{order.store}</p>
                  <p class="text-xs text-slate-400">{order.date}</p>
                </div>
                <span class={`text-[10px] px-2 py-0.5 rounded-full capitalize font-medium ${STATUS_STYLES[order.status] || "bg-slate-100 text-slate-600"}`}>
                  {order.status}
                </span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-slate-500 dark:text-slate-400">
                  {order.items} {t("orders.items_count")} &middot; {order.id}
                </span>
                <span class="font-bold text-slate-800 dark:text-slate-100">{formatPrice(order.total)}</span>
              </div>
              {order.status === "delivered" && (
                <button class="mt-2 w-full py-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg text-xs text-blue-500 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  {t("orders.reorder")}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
