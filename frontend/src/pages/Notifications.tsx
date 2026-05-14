import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getNotificationPreferences,
  updateNotificationPreferences,
  type Notification,
  type NotificationPreferences,
} from "../utils/api";

const NOTIFICATION_ICONS: Record<string, string> = {
  promotion: "M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7",
  order: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  budget: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  price_drop: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
  wallet: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  system: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
};

export function Notifications() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"list" | "prefs">("list");

  useEffect(() => {
    if (!isAuthenticated) { setLocation("/auth"); return; }
    Promise.all([
      getNotifications().then((r) => setNotifications(r.notifications)).catch(() => {}),
      getNotificationPreferences().then(setPrefs).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {}
  };

  const togglePref = async (key: keyof NotificationPreferences) => {
    if (!prefs) return;
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    try {
      await updateNotificationPreferences({ [key]: !prefs[key] });
    } catch {
      setPrefs(prefs);
    }
  };

  if (!isAuthenticated) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-3 flex items-center justify-between border-b border-slate-100 dark:border-slate-700">
        <div class="flex items-center gap-3">
          <button onClick={() => setLocation("/profile")} class="p-1 -ml-1 text-slate-400 hover:text-slate-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("notifications.title")}</h1>
          {unreadCount > 0 && (
            <span class="px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full">{unreadCount}</span>
          )}
        </div>
        <div class="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
          <button onClick={() => setTab("list")} class={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === "list" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>
            {t("notifications.title")}
          </button>
          <button onClick={() => setTab("prefs")} class={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${tab === "prefs" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"}`}>
            {t("notifications.preferences")}
          </button>
        </div>
      </div>

      {tab === "list" ? (
        <div class="p-4">
          {notifications.length > 0 && (
            <button onClick={handleMarkAllRead} class="text-xs text-blue-500 font-medium mb-3 flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              {t("notifications.mark_all_read")}
            </button>
          )}
          {loading ? (
            <div class="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} class="flex gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                  <div class="w-10 h-10 skeleton-shimmer rounded-lg shrink-0" />
                  <div class="flex-1 space-y-2">
                    <div class="h-3 w-3/4 skeleton-shimmer rounded" />
                    <div class="h-3 w-1/2 skeleton-shimmer rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div class="text-center py-16">
              <svg class="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <p class="text-sm text-slate-400">{t("notifications.empty")}</p>
            </div>
          ) : (
            <div class="space-y-2">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  class={`flex gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                    n.read
                      ? "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
                      : "bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30"
                  }`}
                  onClick={() => !n.read && handleMarkRead(n.id)}
                >
                  <div class={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    n.read ? "bg-slate-100 dark:bg-slate-700" : "bg-blue-100 dark:bg-blue-900/30"
                  }`}>
                    <svg class={`w-5 h-5 ${n.read ? "text-slate-400" : "text-blue-500"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={NOTIFICATION_ICONS[n.type] || NOTIFICATION_ICONS.system} />
                    </svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-start justify-between gap-2">
                      <p class={`text-sm ${n.read ? "text-slate-600 dark:text-slate-400" : "text-slate-800 dark:text-slate-200 font-medium"}`}>{n.title}</p>
                      {!n.read && <span class="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />}
                    </div>
                    <p class="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.body}</p>
                    <p class="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleDateString()} • {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div class="p-4">
          <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
            {prefs && ([
              { key: "push" as const, label: "notifications.push" },
              { key: "email" as const, label: "notifications.email" },
              { key: "sms" as const, label: "notifications.sms" },
              { key: "promotions" as const, label: "notifications.promotions" },
              { key: "order_updates" as const, label: "notifications.order_updates" },
              { key: "budget_alerts" as const, label: "notifications.budget_alerts" },
              { key: "price_drops" as const, label: "notifications.price_drops" },
            ]).map(({ key, label }) => (
              <div key={key} class="flex items-center justify-between px-4 py-3.5">
                <span class="text-sm font-medium text-slate-700 dark:text-slate-300">{t(label)}</span>
                <button
                  onClick={() => togglePref(key)}
                  class={`relative w-11 h-6 rounded-full transition-colors ${prefs[key] ? "bg-blue-500" : "bg-slate-300 dark:bg-slate-600"}`}
                >
                  <span class={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${prefs[key] ? "translate-x-5" : ""}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
