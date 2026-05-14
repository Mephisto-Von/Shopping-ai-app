import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { getCommunityTrends, getCommunityReviews, type CommunityTrend } from "../utils/api";
import { ProductCard } from "../components/ProductCard";

const TREND_ICONS: Record<string, string> = {
  up: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  down: "M13 17h8m0 0V9m0 8l-8-8-4 4-6-6",
  stable: "M5 12h14",
};

const TREND_COLORS: Record<string, string> = {
  up: "text-green-500",
  down: "text-red-500",
  stable: "text-slate-400",
};

export function CommunityInsights() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [trends, setTrends] = useState<CommunityTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrend, setSelectedTrend] = useState<CommunityTrend | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { setLocation("/auth"); return; }
    getCommunityTrends().then(setTrends).catch(() => {}).finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700">
        <button onClick={() => setLocation("/profile")} class="p-1 -ml-1 text-slate-400 hover:text-slate-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("community.title")}</h1>
      </div>

      {loading ? (
        <div class="p-4 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} class="h-16 skeleton-shimmer rounded-xl" />)}
        </div>
      ) : (
        <div class="p-4 space-y-5">
          {selectedTrend ? (
            <div>
              <button onClick={() => setSelectedTrend(null)} class="flex items-center gap-1 text-sm text-blue-500 font-medium mb-3">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
                {t("community.trends")}
              </button>
              <div class="flex items-center gap-2 mb-4">
                <h2 class="font-semibold text-slate-800 dark:text-slate-100">{selectedTrend.category}</h2>
                <span class={`flex items-center gap-0.5 text-xs font-medium ${TREND_COLORS[selectedTrend.trend]}`}>
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={TREND_ICONS[selectedTrend.trend]} />
                  </svg>
                  {selectedTrend.change > 0 ? "+" : ""}{selectedTrend.change}%
                </span>
              </div>
              <div class="grid grid-cols-2 gap-3">
                {selectedTrend.popularProducts.map((p) => (
                  <ProductCard key={p.id} id={p.id} title={p.title} price={p.price} image={p.image} rating={p.rating} />
                ))}
              </div>
            </div>
          ) : (
            <>
              <h2 class="font-semibold text-sm text-slate-700 dark:text-slate-300">{t("community.trends")}</h2>
              <div class="grid grid-cols-1 gap-3">
                {trends.map((trend) => (
                  <button
                    key={trend.category}
                    onClick={() => setSelectedTrend(trend)}
                    class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 text-left hover:border-blue-200 dark:hover:border-blue-800 transition-colors"
                  >
                    <div class="flex items-center justify-between mb-2">
                      <h3 class="font-semibold text-sm text-slate-800 dark:text-slate-100">{trend.category}</h3>
                      <span class={`flex items-center gap-0.5 text-xs font-medium ${TREND_COLORS[trend.trend]}`}>
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={TREND_ICONS[trend.trend]} />
                        </svg>
                        {trend.change > 0 ? "+" : ""}{trend.change}%
                      </span>
                    </div>
                    <div class="flex gap-2">
                      {trend.popularProducts.slice(0, 3).map((p) => (
                        <img key={p.id} src={p.image} alt="" class="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                      ))}
                      {trend.popularProducts.length > 3 && (
                        <div class="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs text-slate-400 font-medium">
                          +{trend.popularProducts.length - 3}
                        </div>
                      )}
                    </div>
                    <p class="text-xs text-slate-400 mt-2">{t("community.this_week")}</p>
                  </button>
                ))}
                {trends.length === 0 && (
                  <p class="text-center text-sm text-slate-400 py-8">{t("common.error")}</p>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
