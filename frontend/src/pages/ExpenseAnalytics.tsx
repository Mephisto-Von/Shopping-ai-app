import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { getExpenseAnalytics, getSpendingForecast, type ExpenseAnalytics } from "../utils/api";
import { formatPrice } from "../utils/formatters";

export function ExpenseAnalytics() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [analytics, setAnalytics] = useState<ExpenseAnalytics | null>(null);
  const [forecast, setForecast] = useState<{ forecast: number; confidence: number; breakdown: { category: string; predicted: number }[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [months, setMonths] = useState(3);

  useEffect(() => {
    if (!isAuthenticated) { setLocation("/auth"); return; }
    setLoading(true);
    Promise.all([
      getExpenseAnalytics(months).then(setAnalytics).catch(() => {}),
      getSpendingForecast().then(setForecast).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [isAuthenticated, months]);

  if (!isAuthenticated) return null;

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-700">
        <div class="flex items-center gap-3">
          <button onClick={() => setLocation("/budget")} class="p-1 -ml-1 text-slate-400 hover:text-slate-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("analytics.title")}</h1>
        </div>
        <select
          value={months}
          onChange={(e) => setMonths(Number((e.target as HTMLSelectElement).value))}
          class="text-xs text-slate-500 bg-transparent outline-none border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1"
        >
          <option value={1}>{t("analytics.this_month")}</option>
          <option value={3}>{t("analytics.last_months", { count: 3 })}</option>
          <option value={6}>{t("analytics.last_months", { count: 6 })}</option>
          <option value={12}>{t("analytics.last_months", { count: 12 })}</option>
        </select>
      </div>

      {loading ? (
        <div class="p-4 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} class="h-16 skeleton-shimmer rounded-xl" />
          ))}
        </div>
      ) : analytics ? (
        <div class="p-4 space-y-5">
          {/* Summary Cards */}
          <div class="grid grid-cols-2 gap-3">
            <div class="p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
              <p class="text-xs text-slate-500 dark:text-slate-400 mb-1">{t("analytics.total_spent")}</p>
              <p class="text-xl font-bold text-slate-800 dark:text-slate-100">{formatPrice(analytics.totalSpent)}</p>
            </div>
            <div class="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-100 dark:border-green-900/30">
              <p class="text-xs text-slate-500 dark:text-slate-400 mb-1">{t("analytics.monthly_average")}</p>
              <p class="text-xl font-bold text-slate-800 dark:text-slate-100">{formatPrice(analytics.averageMonthly)}</p>
            </div>
          </div>

          {/* Category Breakdown */}
          <div>
            <h2 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{t("analytics.by_category")}</h2>
            <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
              {analytics.categoryBreakdown.map((cat) => (
                <div key={cat.category}>
                  <div class="flex justify-between text-sm mb-1">
                    <span class="text-slate-600 dark:text-slate-400">{cat.category}</span>
                    <span class="font-medium text-slate-800 dark:text-slate-200">{formatPrice(cat.amount)} ({cat.percentage}%)</span>
                  </div>
                  <div class="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Trend */}
          {analytics.monthlyTrend.length > 0 && (
            <div>
              <h2 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{t("analytics.monthly_trend")}</h2>
              <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4">
                <div class="flex items-end gap-2 h-32">
                  {analytics.monthlyTrend.map((m) => {
                    const maxAmount = Math.max(...analytics.monthlyTrend.map((x) => Math.max(x.amount, x.budget)));
                    const spendHeight = maxAmount > 0 ? (m.amount / maxAmount) * 100 : 0;
                    const budgetHeight = maxAmount > 0 ? (m.budget / maxAmount) * 100 : 0;
                    return (
                      <div key={m.month} class="flex-1 flex flex-col items-center gap-1">
                        <div class="w-full flex flex-col items-center" style={{ height: "100px" }}>
                          <div class="w-3 bg-blue-200 dark:bg-blue-900/40 rounded-t" style={{ height: `${budgetHeight}%` }} />
                          <div class="w-3 bg-blue-500 rounded-t -mt-1" style={{ height: `${spendHeight}%` }} />
                        </div>
                        <span class="text-[10px] text-slate-400">{m.month.slice(0, 3)}</span>
                      </div>
                    );
                  })}
                </div>
                <div class="flex justify-center gap-4 mt-3 text-xs text-slate-500">
                  <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 bg-blue-500 rounded" /> {t("analytics.spent")}</span>
                  <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 bg-blue-200 dark:bg-blue-900/40 rounded" /> {t("analytics.budget")}</span>
                </div>
              </div>
            </div>
          )}

          {/* Top Stores */}
          {analytics.topStores.length > 0 && (
            <div>
              <h2 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{t("analytics.top_stores")}</h2>
              <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
                {analytics.topStores.map((s) => (
                  <div key={s.store} class="flex items-center justify-between px-4 py-3">
                    <div>
                      <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{s.store}</p>
                      <p class="text-xs text-slate-400">{s.count} {t("orders.items_count")}</p>
                    </div>
                    <span class="text-sm font-semibold text-slate-800 dark:text-slate-200">{formatPrice(s.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Insights */}
          {analytics.insights.length > 0 && (
            <div>
              <h2 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{t("analytics.insights")}</h2>
              <div class="space-y-2">
                {analytics.insights.map((insight, i) => (
                  <div key={i} class="flex gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/10 dark:to-purple-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                    <svg class="w-5 h-5 text-blue-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p class="text-sm text-slate-600 dark:text-slate-400">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Forecast */}
          {forecast && (
            <div>
              <h2 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">{t("analytics.forecast")}</h2>
              <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-sm text-slate-500">{t("analytics.total_spent")}</span>
                  <span class="text-lg font-bold text-slate-800 dark:text-slate-100">{formatPrice(forecast.forecast)}</span>
                </div>
                <div class="flex items-center gap-2 text-xs text-slate-400 mb-3">
                  <span class="w-2 h-2 bg-green-400 rounded-full" />
                  {t("analytics.forecast")} • {Math.round(forecast.confidence * 100)}% confidence
                </div>
                {forecast.breakdown.map((b) => (
                  <div key={b.category} class="flex justify-between text-sm py-1">
                    <span class="text-slate-500">{b.category}</span>
                    <span class="text-slate-700 dark:text-slate-300">{formatPrice(b.predicted)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div class="p-4 text-center text-slate-400 text-sm pt-8">{t("common.error")}</div>
      )}
    </div>
  );
}
