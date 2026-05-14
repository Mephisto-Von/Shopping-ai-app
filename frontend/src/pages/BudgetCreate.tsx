import { useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useBudgetStore } from "../stores/budgetStore";
import { formatPrice } from "../utils/formatters";

const DEFAULT_CATEGORIES = [
  { name: "Groceries", limit: 12000 },
  { name: "Electronics", limit: 5000 },
  { name: "Clothing", limit: 3000 },
  { name: "Dining", limit: 3000 },
  { name: "Transport", limit: 2000 },
  { name: "Entertainment", limit: 2000 },
  { name: "Healthcare", limit: 1000 },
  { name: "Other", limit: 2000 },
];

export function BudgetCreate() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { createBudget } = useBudgetStore();

  const [name, setName] = useState("Monthly Budget");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES.map((c) => ({ ...c, enabled: true })));
  const [showAiSuggestion, setShowAiSuggestion] = useState(true);

  const totalLimit = categories.filter((c) => c.enabled).reduce((sum, c) => sum + c.limit, 0);

  const toggleCategory = (index: number) => {
    setCategories((prev) => prev.map((c, i) => (i === index ? { ...c, enabled: !c.enabled } : c)));
  };

  const updateLimit = (index: number, value: number) => {
    setCategories((prev) => prev.map((c, i) => (i === index ? { ...c, limit: Math.max(0, value) } : c)));
  };

  const aiSuggestion = () => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.name === "Groceries") return { ...c, limit: 15000, enabled: true };
        if (c.name === "Electronics") return { ...c, limit: 5000, enabled: true };
        if (c.name === "Dining") return { ...c, limit: 2500, enabled: true };
        if (c.name === "Transport") return { ...c, limit: 1500, enabled: true };
        if (c.name === "Clothing") return { ...c, limit: 2000, enabled: false };
        if (c.name === "Entertainment") return { ...c, limit: 1000, enabled: false };
        return { ...c, enabled: false };
      })
    );
    setShowAiSuggestion(false);
  };

  const handleSubmit = async () => {
    const enabledCategories = categories.filter((c) => c.enabled);
    await createBudget({
      name,
      totalLimit,
      categories: enabledCategories,
      month: new Date().toLocaleString("default", { month: "long" }),
    });
    setLocation("/budget");
  };

  return (
    <div class="pb-24 px-4 pt-4">
      {/* Header */}
      <div class="flex items-center gap-3 mb-6">
        <button onClick={() => setLocation("/budget")} class="p-2 -ml-2 text-slate-600 dark:text-slate-300">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("budget.create")}</h1>
      </div>

      {/* AI Suggestion Chip */}
      {showAiSuggestion && (
        <button
          onClick={aiSuggestion}
          class="w-full mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl border border-purple-100 dark:border-purple-900/30 flex items-center gap-3"
        >
          <svg class="w-5 h-5 text-purple-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <div class="text-left">
            <p class="text-sm font-medium text-purple-700 dark:text-purple-300">{t("budget.ai_insight")}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Based on your spending history</p>
          </div>
        </button>
      )}

      {/* Budget Name */}
      <div class="mb-4">
        <label class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 block">{t("budget.category")}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName((e.target as HTMLInputElement).value)}
          class="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500/50"
        />
      </div>

      {/* Categories */}
      <div class="space-y-3">
        {categories.map((cat, i) => (
          <div
            key={cat.name}
            class={`bg-white dark:bg-slate-800 rounded-xl p-4 border transition-all ${
              cat.enabled
                ? "border-blue-200 dark:border-blue-800 shadow-sm"
                : "border-slate-100 dark:border-slate-700 opacity-60"
            }`}
          >
            <div class="flex items-center justify-between mb-2">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cat.enabled}
                  onChange={() => toggleCategory(i)}
                  class="w-4 h-4 rounded border-slate-300 text-blue-500 focus:ring-blue-500"
                />
                <span class="text-sm font-medium text-slate-800 dark:text-slate-100">{cat.name}</span>
              </label>
            </div>
            {cat.enabled && (
              <>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-xs text-slate-400">{t("budget.limit")}</span>
                  <span class="text-sm font-semibold text-slate-800 dark:text-slate-100">{formatPrice(cat.limit)}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={50000}
                  step={500}
                  value={cat.limit}
                  onChange={(e) => updateLimit(i, parseInt((e.target as HTMLInputElement).value))}
                  class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
                />
                <div class="flex justify-between text-[10px] text-slate-400 mt-0.5">
                  <span>{formatPrice(500)}</span>
                  <span>{formatPrice(50000)}</span>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Total */}
      <div class="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
        <div class="flex items-center justify-between">
          <span class="text-sm text-slate-600 dark:text-slate-300">{t("budget.limit")}</span>
          <span class="text-xl font-bold text-blue-600 dark:text-blue-400">{formatPrice(totalLimit)}</span>
        </div>
      </div>

      {/* Buttons */}
      <div class="flex gap-3 mt-6">
        <button
          onClick={() => setLocation("/budget")}
          class="flex-1 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          {t("common.cancel")}
        </button>
        <button
          onClick={handleSubmit}
          class="flex-1 py-3 bg-blue-500 text-white rounded-xl font-semibold text-sm hover:bg-blue-600 active:bg-blue-700 transition-colors"
        >
          {t("common.save")}
        </button>
      </div>
    </div>
  );
}
