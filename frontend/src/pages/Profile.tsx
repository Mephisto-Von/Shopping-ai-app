import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { useUiStore } from "../stores/uiStore";
import { useCartStore } from "../stores/cartStore";
import { formatPrice } from "../utils/formatters";

export function Profile() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, language, toggleTheme, setLanguage } = useUiStore();
  const cartCount = useCartStore((s) => s.itemCount());

  if (!isAuthenticated) {
    return (
      <div class="flex flex-col items-center justify-center min-h-[70vh] pb-20 px-4">
        <div class="w-20 h-20 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center mb-4">
          <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <p class="text-slate-500 dark:text-slate-400 text-sm mb-4">{t("profile.title")}</p>
        <button
          onClick={() => setLocation("/auth")}
          class="px-6 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors"
        >
          {t("auth.login")}
        </button>
      </div>
    );
  }

  const settingsItems = [
    { key: "orders", path: "/orders", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" },
    { key: "wallet", path: "/wallet", icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" },
    { key: "loyalty", path: "/loyalty", icon: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" },
    { key: "groups", path: "/groups", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
    { key: "notifications", path: "/notifications", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" },
  ];

  const secondaryItems = [
    { key: "coaching", path: "/coaching", icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" },
    { key: "community", path: "/community", icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" },
  ];

  return (
    <div class="pb-20">
      {/* Profile Header */}
      <div class="px-4 pt-8 pb-6 text-center">
        <div class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center mx-auto mb-3">
          {user?.avatar ? (
            <img src={user.avatar} alt="" class="w-full h-full rounded-full object-cover" />
          ) : (
            <span class="text-2xl font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
          )}
        </div>
        <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100">{user?.name || "User"}</h2>
        <p class="text-sm text-slate-400">{user?.email}</p>
      </div>

      {/* Quick Stats */}
      <div class="mx-4 grid grid-cols-3 gap-3 mb-6">
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center">
          <p class="text-lg font-bold text-blue-500">0</p>
          <p class="text-xs text-slate-400">{t("profile.orders")}</p>
        </div>
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center">
          <p class="text-lg font-bold text-green-500">{formatPrice(0)}</p>
          <p class="text-xs text-slate-400">{t("profile.wallet")}</p>
        </div>
        <div class="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center">
          <p class="text-lg font-bold text-purple-500">{cartCount}</p>
          <p class="text-xs text-slate-400">{t("nav.cart")}</p>
        </div>
      </div>

      {/* Settings List */}
      <div class="mx-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        {settingsItems.map((item) => (
            <button
            key={item.key}
            onClick={() => setLocation(item.path || `/profile/${item.key}`)}
            class="w-full flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700 last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={item.icon} />
            </svg>
            <span class="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1 text-left">
              {t(`profile.${item.key}`)}
            </span>
            <svg class="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ))}
      </div>

      {/* More Features */}
      <div class="mx-4 mt-4">
        <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">{t("profile.settings")}</p>
        <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
          {secondaryItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setLocation(item.path!)}
              class="w-full flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700 last:border-b-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            >
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={item.icon} />
              </svg>
              <span class="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1 text-left">
                {t(`profile.${item.key}`)}
              </span>
              <svg class="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <div class="mx-4 mt-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
        {/* Theme */}
        <div class="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700">
          <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
          <span class="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1">{t("profile.theme")}</span>
          <button
            onClick={toggleTheme}
            class={`relative w-11 h-6 rounded-full transition-colors ${theme === "dark" ? "bg-blue-500" : "bg-slate-300"}`}
          >
            <span
              class={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${theme === "dark" ? "translate-x-5" : ""}`}
            />
          </button>
        </div>

        {/* Language */}
        <div class="flex items-center gap-3 px-4 py-3.5">
          <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1">{t("profile.language")}</span>
          <select
            value={language}
            onChange={(e) => setLanguage((e.target as HTMLSelectElement).value as "en" | "ur")}
            class="text-sm text-slate-500 bg-transparent outline-none cursor-pointer"
          >
            <option value="en">English</option>
            <option value="ur">اردو</option>
          </select>
        </div>
      </div>

      {/* Logout */}
      <div class="mx-4 mt-6">
        <button
          onClick={logout}
          class="w-full py-3 border border-red-200 dark:border-red-900/50 text-red-500 rounded-xl font-medium text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {t("profile.logout")}
        </button>
      </div>

      {/* Version */}
      <p class="text-center text-xs text-slate-400 mt-6">ShopAI v1.0.0</p>
    </div>
  );
}


