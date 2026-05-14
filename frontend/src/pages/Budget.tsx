import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useBudgetStore } from "../stores/budgetStore";
import { BudgetRing } from "../components/BudgetRing";
import { formatPrice, formatPercentage } from "../utils/formatters";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function Budget() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const isRtl = i18n.dir() === "rtl";
  const { budgets, isLoading, fetchBudgets } = useBudgetStore();
  const [currentMonthIdx, setCurrentMonthIdx] = useState(new Date().getMonth());

  useEffect(() => {
    fetchBudgets();
  }, []);

  const currentMonth = MONTHS[currentMonthIdx];
  const budget = budgets[currentMonthIdx] || {
    id: "demo",
    name: currentMonth,
    totalLimit: 30000,
    totalSpent: 18750,
    categories: [
      { id: "1", name: "Groceries", limit: 12000, spent: 8500 },
      { id: "2", name: "Electronics", limit: 8000, spent: 6500 },
      { id: "3", name: "Clothing", limit: 5000, spent: 2250 },
      { id: "4", name: "Dining", limit: 3000, spent: 1200 },
      { id: "5", name: "Transport", limit: 2000, spent: 300 },
    ],
    month: currentMonth,
    createdAt: new Date().toISOString(),
  };

  const percentage = budget.totalLimit > 0 ? budget.totalSpent / budget.totalLimit : 0;
  const isOver = percentage >= 1;
  const isAtRisk = percentage >= 0.75 && percentage < 1;

  return (
    <div class="pb-20">
      {/* Header */}
      <div class="px-4 pt-4 pb-2">
        <div class="flex items-center justify-between">
          <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("budget.title")}</h1>
          <div class="flex gap-2">
            <button
              onClick={() => setLocation("/analytics")}
              class="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title={t("analytics.title")}
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </button>
            <button
              onClick={() => setLocation("/budget/create")}
              class="p-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <div class="px-4 py-2 flex items-center justify-between">
        <button
          onClick={() => setCurrentMonthIdx((p) => Math.max(0, p - 1))}
          class="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={isRtl ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"} />
          </svg>
        </button>
        <span class="font-semibold text-slate-800 dark:text-slate-100">{currentMonth}</span>
        <button
          onClick={() => setCurrentMonthIdx((p) => Math.min(11, p + 1))}
          class="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={isRtl ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
          </svg>
        </button>
      </div>

      {/* Main Ring */}
      <div class="flex flex-col items-center py-4">
        <BudgetRing spent={budget.totalSpent} limit={budget.totalLimit} />
        <div class="mt-4 text-center">
          <p class="text-sm text-slate-500 dark:text-slate-400">{t("budget.spent")}</p>
          <p class="text-2xl font-bold text-slate-800 dark:text-slate-100">{formatPrice(budget.totalSpent)}</p>
          <p class="text-sm text-slate-400">
            {t("budget.remaining")}: {formatPrice(budget.totalLimit - budget.totalSpent)}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div class="mx-4 grid grid-cols-3 gap-3 mb-4">
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center">
          <p class="text-lg font-bold text-slate-800 dark:text-slate-100">{budget.categories.length}</p>
          <p class="text-xs text-slate-400">{t("budget.category")}</p>
        </div>
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center">
          <p class={`text-lg font-bold ${isOver ? "text-red-500" : isAtRisk ? "text-amber-500" : "text-green-500"}`}>
            {formatPercentage(percentage * 100)}
          </p>
          <p class="text-xs text-slate-400">{t("budget.spent")}</p>
        </div>
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center">
          <p class="text-lg font-bold text-slate-800 dark:text-slate-100">{formatPrice(budget.totalLimit)}</p>
          <p class="text-xs text-slate-400">{t("budget.limit")}</p>
        </div>
      </div>

      {/* AI Insight */}
      {false && (
        <div class="mx-4 mb-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-100 dark:border-purple-900/30">
          <div class="flex items-center gap-2 mb-1">
            <svg class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span class="text-xs font-semibold text-purple-600 dark:text-purple-400">{t("budget.ai_insight")}</span>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300">You're spending 40% more on dining this month. Consider setting a lower limit.</p>
        </div>
      )}

      {/* Category Breakdown */}
      <div class="px-4">
        <h3 class="font-semibold text-sm text-slate-800 dark:text-slate-100 mb-3">{t("budget.category")}</h3>
        <div class="space-y-3">
          {budget.categories.map((cat) => {
            const catPct = cat.limit > 0 ? cat.spent / cat.limit : 0;
            return (
              <div key={cat.id} class="bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-100 dark:border-slate-700">
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-sm font-medium text-slate-800 dark:text-slate-100">{cat.name}</span>
                  <span class="text-xs text-slate-400">{formatPercentage(catPct * 100)}</span>
                </div>
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-xs text-slate-500 dark:text-slate-400">
                    {t("budget.spent")}: {formatPrice(cat.spent)}
                  </span>
                  <span class="text-xs text-slate-500 dark:text-slate-400">
                    {t("budget.limit")}: {formatPrice(cat.limit)}
                  </span>
                </div>
                <div class="w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    class={`h-full rounded-full transition-all duration-500 ${
                      catPct >= 1 ? "bg-red-500" : catPct >= 0.75 ? "bg-amber-500" : "bg-green-500"
                    }`}
                    style={{ width: `${Math.min(catPct * 100, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => setLocation("/budget/create")}
        class="fixed bottom-24 right-6 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg shadow-blue-500/30 flex items-center justify-center hover:bg-blue-600 active:scale-95 transition-all"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
}
