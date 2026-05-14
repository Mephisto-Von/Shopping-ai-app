import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useCartStore } from "../stores/cartStore";

const tabs = [
  { path: "/", key: "nav.home" },
  { path: "/search", key: "nav.search" },
  { path: "/budget", key: "nav.budget" },
  { path: "/cart", key: "nav.cart" },
  { path: "/profile", key: "nav.profile" },
] as const;

export function Navigation() {
  const [location, setLocation] = useLocation();
  const { t } = useTranslation();
  const itemCount = useCartStore((s) => s.itemCount());

  return (
    <nav class="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 safe-area-bottom">
      <div class="flex items-center justify-around h-16 max-w-lg mx-auto">
        {tabs.map(({ path, key }) => {
          const isActive = location === path || (path !== "/" && location.startsWith(path));
          return (
            <button
              key={path}
              onClick={() => setLocation(path)}
              class={`flex flex-col items-center justify-center w-full h-full relative transition-colors ${
                isActive ? "text-blue-500" : "text-slate-400 dark:text-slate-500"
              }`}
            >
              {key === "nav.home" && (
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              )}
              {key === "nav.search" && (
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              )}
              {key === "nav.budget" && (
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              )}
              {key === "nav.cart" && (
                <div class="relative">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                  </svg>
                  {itemCount > 0 && (
                    <span class="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  )}
                </div>
              )}
              {key === "nav.profile" && (
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
              <span class="text-[10px] mt-1 font-medium">{t(key)}</span>
              {isActive && <span class="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-blue-500 rounded-full" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
