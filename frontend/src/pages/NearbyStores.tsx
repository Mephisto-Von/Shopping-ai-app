import { useEffect, useState } from "preact/hooks";
import { useLocation, useSearchParams } from "wouter";
import { useTranslation } from "react-i18next";
import { StoreListItem } from "../components/StoreListItem";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { useUiStore } from "../stores/uiStore";
import { getNearbyStores, type Store } from "../utils/api";

export function NearbyStores() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("product") || "";
  const { location, locationPermission, setLocation: setMapLocation, setLocationPermission } = useUiStore();

  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [manualAddress, setManualAddress] = useState("");

  useEffect(() => {
    if (locationPermission === "prompt") {
      navigator.geolocation?.getCurrentPosition(
        (pos) => {
          setMapLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: "Current Location" });
          setLocationPermission("granted");
        },
        () => {
          setLocationPermission("denied");
          setMapLocation({ lat: 24.8607, lng: 67.0011, label: "Karachi" });
        }
      );
    }
  }, []);

  useEffect(() => {
    if (!location || !productId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getNearbyStores(productId, location.lat, location.lng)
      .then(setStores)
      .catch(() => {
        setStores([
          { id: "1", name: "TechMart Gulshan", distance: 1.2, price: 5499, inStock: true, deliveryEta: "Today", trustBadge: "Verified" },
          { id: "2", name: "City Electronics", distance: 2.5, price: 5799, inStock: true, deliveryEta: "Tomorrow", trustBadge: "Premium" },
          { id: "3", name: "Online Bazaar", distance: 3.8, price: 5299, inStock: true, deliveryEta: "2 days" },
          { id: "4", name: "Metro Mall", distance: 5.1, price: 5999, inStock: false, deliveryEta: "N/A" },
        ]);
      })
      .finally(() => setLoading(false));
  }, [location, productId]);

  const handleManualLocation = () => {
    if (manualAddress.trim()) {
      setMapLocation({ lat: 24.86, lng: 67.0, label: manualAddress });
    }
  };

  return (
    <div class="pb-20">
      {/* Header */}
      <div class="px-4 pt-4 pb-2 flex items-center justify-between">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("location.nearby_stores")}</h1>
        <div class="flex items-center gap-2">
          <button
            onClick={() => navigate("/route-planner")}
            class="p-2 text-slate-500 hover:text-blue-500 transition-colors"
            title={t("route.title")}
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
            </svg>
          </button>
          <div class="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
          <button
            onClick={() => setViewMode("list")}
            class={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              viewMode === "list" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"
            }`}
          >
            List
          </button>
          <button
            onClick={() => setViewMode("map")}
            class={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              viewMode === "map" ? "bg-white dark:bg-slate-700 text-blue-500 shadow-sm" : "text-slate-500"
            }`}
          >
            Map
          </button>
        </div>
      </div>
      </div>

      {/* Location Info */}
      {location && (
        <div class="px-4 pb-2">
          <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{location.label}</span>
          </div>
        </div>
      )}

      {/* Manual Location */}
      {locationPermission === "denied" && (
        <div class="px-4 pb-3">
          <div class="flex gap-2">
            <input
              type="text"
              value={manualAddress}
              onChange={(e) => setManualAddress((e.target as HTMLInputElement).value)}
              placeholder={t("location.set_manual")}
              class="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500/50"
            />
            <button
              onClick={handleManualLocation}
              class="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600"
            >
              {t("common.save")}
            </button>
          </div>
        </div>
      )}

      {/* Map View (Mock) */}
      {viewMode === "map" && (
        <div class="mx-4 h-64 bg-slate-200 dark:bg-slate-700 rounded-xl overflow-hidden relative mb-3">
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="text-center">
              <svg class="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              <p class="text-xs text-slate-400">Map view</p>
              {location && (
                <p class="text-xs text-slate-500 mt-1">{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Store List */}
      <div class="px-4">
        {loading ? (
          <div class="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} class="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <div class="w-10 h-10 skeleton-shimmer rounded-lg" />
                <div class="flex-1 space-y-2">
                  <div class="h-3 w-2/3 skeleton-shimmer rounded" />
                  <div class="h-3 w-1/3 skeleton-shimmer rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : stores.length === 0 ? (
          <div class="text-center py-12">
            <p class="text-slate-400 text-sm">{t("search.no_results")}</p>
          </div>
        ) : (
          <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
            {stores.map((s) => (
              <StoreListItem
                key={s.id}
                name={s.name}
                distance={s.distance}
                price={s.price}
                inStock={s.inStock}
                trustBadge={s.trustBadge}
                onDirections={() => {}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
