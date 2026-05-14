import { useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { useAuthStore } from "../stores/authStore";
import { optimizeRoute, type RouteStop, type StoreDetail, getStoreDetail } from "../utils/api";

interface RouteStore {
  storeId: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  products: string[];
}

export function RoutePlanner() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();
  const [stops, setStops] = useState<RouteStore[]>([]);
  const [optimizedRoute, setOptimizedRoute] = useState<RouteStop[] | null>(null);
  const [routeMeta, setRouteMeta] = useState<{ totalDistance: number; totalTime: number } | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [storeInput, setStoreInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAddStop = async () => {
    const id = storeInput.trim();
    if (!id || stops.some((s) => s.storeId === id)) return;
    try {
      const store: StoreDetail = await getStoreDetail(id);
      setStops((prev) => [...prev, {
        storeId: store.id,
        name: store.name,
        lat: store.location.lat,
        lng: store.location.lng,
        address: store.address,
        products: [],
      }]);
      setStoreInput("");
      setOptimizedRoute(null);
      setRouteMeta(null);
    } catch {
      setError("Store not found. Enter a valid store ID.");
    }
  };

  const handleRemoveStop = (storeId: string) => {
    setStops((prev) => prev.filter((s) => s.storeId !== storeId));
    setOptimizedRoute(null);
    setRouteMeta(null);
  };

  const handleOptimize = async () => {
    if (stops.length < 2) return;
    setOptimizing(true);
    setError(null);
    try {
      const result = await optimizeRoute(stops.map((s) => ({
        storeId: s.storeId,
        lat: s.lat,
        lng: s.lng,
      })));
      setOptimizedRoute(result.route.sort((a, b) => a.order - b.order));
      setRouteMeta({ totalDistance: result.totalDistance, totalTime: result.totalTime });
    } catch {
      setError(t("common.error"));
    } finally {
      setOptimizing(false);
    }
  };

  const handleStartNavigation = () => {
    if (!optimizedRoute || optimizedRoute.length === 0) return;
    const first = optimizedRoute[0];
    const dest = `${first.lat},${first.lng}`;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${dest}`, "_blank");
  };

  if (!isAuthenticated) {
    return (
      <div class="pb-20 p-4 text-center text-slate-400 text-sm pt-16">
        <button onClick={() => setLocation("/auth")} class="text-blue-500 font-medium">{t("auth.login")}</button>
      </div>
    );
  }

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-slate-100 dark:border-slate-700">
        <button onClick={() => setLocation("/nearby")} class="p-1 -ml-1 text-slate-400 hover:text-slate-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("route.title")}</h1>
      </div>

      <div class="p-4 space-y-4">
        {/* Add Stop */}
        <div class="flex gap-2">
          <input
            type="text"
            value={storeInput}
            onChange={(e) => setStoreInput((e.target as HTMLInputElement).value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddStop()}
            placeholder={t("route.add_store")}
            class="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50"
          />
          <button
            onClick={handleAddStop}
            disabled={!storeInput.trim()}
            class="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("route.add_stop")}
          </button>
        </div>
        {error && <p class="text-xs text-red-500">{error}</p>}

        {/* Stops List */}
        {stops.length === 0 ? (
          <div class="text-center py-12">
            <svg class="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
            <p class="text-sm text-slate-400">{t("route.empty")}</p>
          </div>
        ) : (
          <div class="space-y-2">
            {stops.map((stop, i) => (
              <div key={stop.storeId} class="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <div class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center text-sm font-bold shrink-0">
                  {i + 1}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{stop.name}</p>
                  <p class="text-xs text-slate-400 truncate">{stop.address}</p>
                </div>
                <button
                  onClick={() => handleRemoveStop(stop.storeId)}
                  class="p-1.5 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Optimize Button */}
        {stops.length >= 2 && !optimizedRoute && (
          <button
            onClick={handleOptimize}
            disabled={optimizing}
            class="w-full py-3 bg-blue-500 text-white rounded-xl font-medium text-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {optimizing ? (
              <><span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t("route.optimizing")}</>
            ) : (
              <>{t("route.optimize")} ({stops.length} {t("route.add_stop").toLowerCase()})</>
            )}
          </button>
        )}

        {/* Optimized Route */}
        {optimizedRoute && routeMeta && (
          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30 text-center">
                <p class="text-xs text-slate-500 dark:text-slate-400">{t("route.total_distance")}</p>
                <p class="text-lg font-bold text-blue-500">{Math.round(routeMeta.totalDistance * 10) / 10} {t("route.km")}</p>
              </div>
              <div class="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-900/30 text-center">
                <p class="text-xs text-slate-500 dark:text-slate-400">{t("route.total_time")}</p>
                <p class="text-lg font-bold text-green-500">{Math.round(routeMeta.totalTime)} {t("route.minutes")}</p>
              </div>
            </div>

            <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
              {optimizedRoute.map((stop, i) => (
                <div key={stop.storeId} class="flex items-center gap-3 p-3">
                  <div class={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                    i === 0 ? "bg-green-100 dark:bg-green-900/30 text-green-500" :
                    i === optimizedRoute.length - 1 ? "bg-red-100 dark:bg-red-900/30 text-red-500" :
                    "bg-blue-100 dark:bg-blue-900/30 text-blue-500"
                  }`}>
                    {i + 1}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{stop.storeName}</p>
                    <p class="text-xs text-slate-400">{stop.estimatedTime} {t("route.minutes")} • {stop.address}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleStartNavigation}
              class="w-full py-3 bg-green-500 text-white rounded-xl font-medium text-sm hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              {t("route.start")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
