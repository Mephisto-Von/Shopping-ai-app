import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { getCoachingGoals, getCoachingTips, createCoachingGoal, type CoachingGoal, type CoachingTip } from "../utils/api";
import { formatPrice, formatPercentage } from "../utils/formatters";

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
  intermediate: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  advanced: "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400",
};

export function FinancialCoaching() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [goals, setGoals] = useState<CoachingGoal[]>([]);
  const [tips, setTips] = useState<CoachingTip[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"goals" | "tips">("goals");
  const [showCreate, setShowCreate] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: "", targetAmount: 0, savedAmount: 0, deadline: "", category: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { setLocation("/auth"); return; }
    Promise.all([
      getCoachingGoals().then(setGoals).catch(() => {}),
      getCoachingTips().then(setTips).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleCreateGoal = async () => {
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline) return;
    setCreating(true);
    try {
      const goal = await createCoachingGoal(newGoal);
      setGoals((prev) => [...prev, goal]);
      setShowCreate(false);
      setNewGoal({ title: "", targetAmount: 0, savedAmount: 0, deadline: "", category: "" });
    } catch {} finally {
      setCreating(false);
    }
  };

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
          <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("coaching.title")}</h1>
        </div>
      </div>

      {loading ? (
        <div class="p-4 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} class="h-20 skeleton-shimmer rounded-xl" />)}
        </div>
      ) : (
        <div class="p-4 space-y-4">
          <div class="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
            <button onClick={() => setTab("goals")} class={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${tab === "goals" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>{t("coaching.goals")}</button>
            <button onClick={() => setTab("tips")} class={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${tab === "tips" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>{t("coaching.tips")}</button>
          </div>

          {tab === "goals" ? (
            <>
              <div class="flex justify-between items-center">
                <p class="text-sm text-slate-500">{goals.length} {t("coaching.goals").toLowerCase()}</p>
                <button onClick={() => setShowCreate(!showCreate)} class="text-xs text-blue-500 font-medium flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                  </svg>
                  {t("coaching.create_goal")}
                </button>
              </div>

              {showCreate && (
                <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
                  <input type="text" value={newGoal.title} onChange={(e) => setNewGoal({ ...newGoal, title: (e.target as HTMLInputElement).value })} placeholder={t("coaching.goal_title")} class="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50" />
                  <div class="grid grid-cols-2 gap-2">
                    <input type="number" value={newGoal.targetAmount || ""} onChange={(e) => setNewGoal({ ...newGoal, targetAmount: Number((e.target as HTMLInputElement).value) })} placeholder={t("coaching.target")} class="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50" />
                    <input type="number" value={newGoal.savedAmount || ""} onChange={(e) => setNewGoal({ ...newGoal, savedAmount: Number((e.target as HTMLInputElement).value) })} placeholder={t("coaching.saved")} class="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50" />
                  </div>
                  <input type="date" value={newGoal.deadline} onChange={(e) => setNewGoal({ ...newGoal, deadline: (e.target as HTMLInputElement).value })} class="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50" />
                  <button onClick={handleCreateGoal} disabled={creating || !newGoal.title || !newGoal.targetAmount || !newGoal.deadline} class="w-full py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-50">
                    {creating ? <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> : t("coaching.create_goal")}
                  </button>
                </div>
              )}

              {goals.length === 0 ? (
                <div class="text-center py-12">
                  <p class="text-sm text-slate-400">{t("coaching.no_goals")}</p>
                </div>
              ) : (
                <div class="space-y-3">
                  {goals.map((g) => {
                    const pct = g.targetAmount > 0 ? g.savedAmount / g.targetAmount : 0;
                    return (
                      <div key={g.id} class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4">
                        <div class="flex justify-between items-start mb-2">
                          <h3 class="font-semibold text-sm text-slate-800 dark:text-slate-100">{g.title}</h3>
                          <span class={`px-2 py-0.5 text-xs font-medium rounded-full ${pct >= 1 ? "bg-green-100 dark:bg-green-900/30 text-green-600" : "text-slate-500 bg-slate-100 dark:bg-slate-700"}`}>{pct >= 1 ? t("coaching.on_track") : `${formatPercentage(pct * 100)}`}</span>
                        </div>
                        <div class="flex justify-between text-xs text-slate-400 mb-2">
                          <span>{t("coaching.saved")}: {formatPrice(g.savedAmount)}</span>
                          <span>{t("coaching.target")}: {formatPrice(g.targetAmount)}</span>
                        </div>
                        <div class="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div class="h-full bg-green-500 rounded-full transition-all" style={{ width: `${Math.min(pct * 100, 100)}%` }} />
                        </div>
                        {g.deadline && <p class="text-xs text-slate-400 mt-2">{t("coaching.deadline")}: {new Date(g.deadline).toLocaleDateString()}</p>}
                        {g.tips?.length > 0 && (
                          <div class="mt-2 space-y-1">
                            {g.tips.map((tip, i) => <p key={i} class="text-xs text-blue-500 flex items-center gap-1"><svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>{tip}</p>)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div class="grid grid-cols-1 gap-3">
              {tips.map((tip) => (
                <div key={tip.id} class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4">
                  <div class="flex items-start justify-between mb-2">
                    <h3 class="font-semibold text-sm text-slate-800 dark:text-slate-100">{tip.title}</h3>
                    <span class={`px-2 py-0.5 text-[10px] font-medium rounded-full ${DIFFICULTY_COLORS[tip.difficulty] || DIFFICULTY_COLORS.beginner}`}>{t(`coaching.${tip.difficulty}`)}</span>
                  </div>
                  <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{tip.summary}</p>
                  <span class="text-xs text-slate-400 mt-2 inline-block">{tip.category}</span>
                </div>
              ))}
              {tips.length === 0 && <p class="text-center text-sm text-slate-400 py-8">{t("coaching.all_tips")}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
