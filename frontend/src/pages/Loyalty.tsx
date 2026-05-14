import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { getLoyaltyInfo, claimReward, type LoyaltyInfo } from "../utils/api";

const TIER_COLORS: Record<string, string> = {
  bronze: "from-amber-700 to-amber-500",
  silver: "from-slate-400 to-slate-300",
  gold: "from-yellow-500 to-yellow-300",
  platinum: "from-cyan-500 to-blue-400",
};

const TIER_ICONS: Record<string, string> = {
  bronze: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1",
  silver: "M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01",
  gold: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
  platinum: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
};

export function Loyalty() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [loyalty, setLoyalty] = useState<LoyaltyInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<string | null>(null);
  const [tab, setTab] = useState<"rewards" | "history">("rewards");

  useEffect(() => {
    if (!isAuthenticated) { setLocation("/auth"); return; }
    getLoyaltyInfo().then(setLoyalty).catch(() => {}).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleClaim = async (rewardId: string) => {
    setClaiming(rewardId);
    try {
      await claimReward(rewardId);
      setLoyalty((prev) => prev ? { ...prev, rewards: prev.rewards.map((r) => r.id === rewardId ? { ...r, claimed: true } : r), points: prev.points - (prev.rewards.find((r) => r.id === rewardId)?.pointsCost || 0) } : prev);
    } catch {} finally {
      setClaiming(null);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700">
        <button onClick={() => setLocation("/profile")} class="p-1 -ml-1 text-slate-400 hover:text-slate-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("loyalty.title")}</h1>
      </div>

      {loading ? (
        <div class="p-4 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} class="h-16 skeleton-shimmer rounded-xl" />)}
        </div>
      ) : loyalty ? (
        <div class="p-4 space-y-4">
          <div class={`bg-gradient-to-br ${TIER_COLORS[loyalty.tier] || TIER_COLORS.bronze} rounded-2xl p-6 text-white`}>
            <div class="flex items-center justify-between mb-3">
              <div>
                <p class="text-sm opacity-80">{t("loyalty.tier")}</p>
                <p class="text-xl font-bold capitalize">{t(`loyalty.${loyalty.tier}`)}</p>
              </div>
              <svg class="w-12 h-12 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d={TIER_ICONS[loyalty.tier] || TIER_ICONS.bronze} />
              </svg>
            </div>
            <div class="flex items-end justify-between">
              <div>
                <p class="text-3xl font-bold">{loyalty.points.toLocaleString()}</p>
                <p class="text-sm opacity-80">{t("loyalty.points")}</p>
              </div>
              <div class="text-right">
                <p class="text-lg font-semibold">{loyalty.lifetimePoints.toLocaleString()}</p>
                <p class="text-xs opacity-80">{t("loyalty.lifetime_points")}</p>
              </div>
            </div>
            {loyalty.pointsToNextTier > 0 && (
              <div class="mt-4">
                <div class="flex justify-between text-xs mb-1">
                  <span class="opacity-80">{t("loyalty.points_to_next")}: {loyalty.pointsToNextTier}</span>
                </div>
                <div class="w-full h-2 bg-white/30 rounded-full overflow-hidden">
                  <div class="h-full bg-white/60 rounded-full" style={{ width: `${Math.min((loyalty.lifetimePoints % 1000) / 10, 100)}%` }} />
                </div>
              </div>
            )}
          </div>

          <p class="text-xs text-slate-400 text-center">{t("loyalty.earn_more")}</p>

          <div class="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
            <button onClick={() => setTab("rewards")} class={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${tab === "rewards" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>{t("loyalty.rewards")}</button>
            <button onClick={() => setTab("history")} class={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${tab === "history" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>{t("loyalty.history")}</button>
          </div>

          {tab === "rewards" ? (
            loyalty.rewards.length === 0 ? (
              <div class="text-center py-8 text-sm text-slate-400">{t("loyalty.no_rewards")}</div>
            ) : (
              <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
                {loyalty.rewards.map((r) => (
                  <div key={r.id} class="flex items-center gap-3 px-4 py-3">
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{r.title}</p>
                      <p class="text-xs text-slate-400">{r.description}</p>
                    </div>
                    <div class="text-right shrink-0">
                      <p class="text-xs font-semibold text-blue-500">{r.pointsCost} pts</p>
                      {r.claimed ? (
                        <span class="text-xs text-green-500">{t("loyalty.claimed")}</span>
                      ) : (
                        <button onClick={() => handleClaim(r.id)} disabled={claiming === r.id || loyalty.points < r.pointsCost} class="text-xs text-blue-500 font-medium hover:text-blue-600 disabled:text-slate-300">
                          {claiming === r.id ? "..." : t("loyalty.claim")}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            loyalty.history.length === 0 ? (
              <div class="text-center py-8 text-sm text-slate-400">{t("loyalty.no_history")}</div>
            ) : (
              <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
                {loyalty.history.map((h, i) => (
                  <div key={i} class="flex items-center justify-between px-4 py-3">
                    <div>
                      <p class="text-sm text-slate-600 dark:text-slate-400">{h.reason}</p>
                      <p class="text-xs text-slate-400">{new Date(h.date).toLocaleDateString()}</p>
                    </div>
                    <span class={`text-sm font-semibold ${h.points > 0 ? "text-green-500" : "text-red-500"}`}>{h.points > 0 ? "+" : ""}{h.points}</span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      ) : (
        <div class="p-4 text-center text-sm text-slate-400 pt-8">{t("common.error")}</div>
      )}
    </div>
  );
}
