import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { createGroupList, getGroupList, joinGroupList, addToGroupList, removeFromGroupList, type GroupList } from "../utils/api";
import { formatPrice } from "../utils/formatters";

export function GroupShopping() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [tab, setTab] = useState<"create" | "join" | "list">("create");
  const [group, setGroup] = useState<GroupList | null>(null);
  const [loading, setLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) setLocation("/auth");
  }, [isAuthenticated]);

  const handleCreate = async () => {
    if (!groupName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const g = await createGroupList(groupName);
      setGroup(g);
      setTab("list");
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (joinCode.trim().length < 4) return;
    setLoading(true);
    setError(null);
    try {
      const g = await joinGroupList(joinCode.trim());
      setGroup(g);
      setTab("list");
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (group?.code) {
      navigator.clipboard.writeText(group.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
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
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("group.title")}</h1>
      </div>

      {!group ? (
        <div class="p-4 space-y-4">
          <div class="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
            <button onClick={() => setTab("create")} class={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${tab === "create" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>{t("group.create")}</button>
            <button onClick={() => setTab("join")} class={`flex-1 py-2 rounded-md text-xs font-medium transition-colors ${tab === "join" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>{t("group.join")}</button>
          </div>

          {tab === "create" ? (
            <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
              <p class="text-sm text-slate-500">{t("group.create_title")}</p>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName((e.target as HTMLInputElement).value)}
                placeholder={t("group.title")}
                class="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              {error && <p class="text-xs text-red-500">{error}</p>}
              <button onClick={handleCreate} disabled={loading || !groupName.trim()} class="w-full py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> : t("group.create")}
              </button>
            </div>
          ) : (
            <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
              <p class="text-sm text-slate-500">{t("group.join_title")}</p>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode((e.target as HTMLInputElement).value)}
                placeholder={t("group.code_placeholder")}
                maxLength={6}
                class="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50 text-center text-lg tracking-widest"
              />
              {error && <p class="text-xs text-red-500">{error}</p>}
              <button onClick={handleJoin} disabled={loading || joinCode.trim().length < 4} class="w-full py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> : t("group.join")}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div class="p-4 space-y-4">
          <div class="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30 p-4">
            <div class="flex items-center justify-between mb-2">
              <h2 class="font-semibold text-slate-800 dark:text-slate-100">{group.name}</h2>
              <span class="text-xs text-slate-500">{group.memberCount} {t("group.members")}</span>
            </div>
            <div class="flex items-center gap-2">
              <code class="flex-1 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg text-sm font-mono text-center tracking-widest">{group.code}</code>
              <button onClick={handleCopyCode} class="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600 shrink-0">
                {copied ? t("group.copied") : t("group.copy_code")}
              </button>
            </div>
            <p class="text-xs text-slate-400 mt-2">{t("group.invite_code")}</p>
          </div>

          <div class="flex justify-between text-sm">
            <span class="text-slate-500">{t("group.total")}:</span>
            <span class="font-bold text-slate-800 dark:text-slate-100">{formatPrice(group.total)}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-slate-500">{t("group.split")} ({group.memberCount}):</span>
            <span class="font-bold text-green-500">{formatPrice(group.memberCount > 0 ? group.total / group.memberCount : group.total)}</span>
          </div>

          {group.items.length === 0 ? (
            <div class="text-center py-8">
              <p class="text-sm text-slate-400">{t("group.empty")}</p>
            </div>
          ) : (
            <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
              {group.items.map((item) => (
                <div key={item.productId} class="flex items-center gap-3 px-4 py-3">
                  <img src={item.image} alt="" class="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{item.title}</p>
                    <p class="text-xs text-slate-400">{formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
