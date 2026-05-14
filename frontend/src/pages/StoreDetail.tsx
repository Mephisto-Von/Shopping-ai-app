import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation, useRoute } from "wouter";
import { ProductCard } from "../components/ProductCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { getStoreDetail, getStoreProducts, type StoreDetail, type Product } from "../utils/api";

export function StoreDetail() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/store/:id");
  const storeId = params?.id;
  const [store, setStore] = useState<StoreDetail | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"products" | "about">("products");

  useEffect(() => {
    if (!storeId) { setLoading(false); return; }
    Promise.all([
      getStoreDetail(storeId).then(setStore).catch(() => {}),
      getStoreProducts(storeId).then((r) => setProducts(r.products)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [storeId]);

  const today = new Date().toLocaleDateString("en", { weekday: "long" });
  const todayHours = store?.hours?.find((h) => h.day.toLowerCase().startsWith(today.toLowerCase().slice(0, 3)));

  if (!storeId) {
    return (
      <div class="pb-20 p-4 text-center text-slate-400 text-sm pt-16">
        {t("common.error")}
      </div>
    );
  }

  return (
    <div class="pb-20">
      {/* Header Image */}
      <div class="relative h-48 bg-gradient-to-br from-blue-400 to-purple-500">
        <button onClick={() => setLocation("/nearby")} class="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur rounded-xl shadow-sm">
          <svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        {store?.image && (
          <img src={store.image} alt="" class="w-full h-full object-cover" />
        )}
      </div>

      {loading ? (
        <div class="p-4 space-y-4">
          <LoadingSkeleton height="1.5rem" width="60%" />
          <LoadingSkeleton height="1rem" width="40%" />
          <LoadingSkeleton height="8rem" className="rounded-xl" />
        </div>
      ) : store ? (
        <>
          {/* Store Info */}
          <div class="px-4 -mt-6 relative z-10">
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <div class="flex items-start justify-between mb-2">
                <div>
                  <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    {store.name}
                    {store.verified && (
                      <span class="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium rounded-full">{t("store.verified")}</span>
                    )}
                  </h1>
                  <p class="text-sm text-slate-500 mt-0.5">{store.address}</p>
                </div>
                <div class="flex items-center gap-1 text-sm font-medium text-yellow-500">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {store.rating} ({store.reviews})
                </div>
              </div>

              <div class="flex items-center gap-4 text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                {todayHours && (
                  <div class="flex items-center gap-1">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span class={todayHours.open && todayHours.close ? "text-green-500" : "text-red-500"}>
                      {todayHours.open && todayHours.close ? t("store.open_now") : t("store.closed")}
                    </span>
                  </div>
                )}
                {store.badges?.map((badge) => (
                  <span key={badge} class="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-slate-500">{badge}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div class="px-4 mt-4 flex gap-2">
            <button class="flex-1 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {t("store.get_directions")}
            </button>
            <button class="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {t("store.call")}
            </button>
          </div>

          {/* Tabs */}
          <div class="px-4 mt-4 border-b border-slate-100 dark:border-slate-700">
            <div class="flex gap-4">
              <button
                onClick={() => setActiveTab("products")}
                class={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "products" ? "text-blue-500 border-blue-500" : "text-slate-400 border-transparent"}`}
              >
                {t("store.products")} ({products.length})
              </button>
              <button
                onClick={() => setActiveTab("about")}
                class={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "about" ? "text-blue-500 border-blue-500" : "text-slate-400 border-transparent"}`}
              >
                {t("store.about")}
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div class="px-4 mt-4">
            {activeTab === "products" ? (
              products.length === 0 ? (
                <p class="text-sm text-slate-400 text-center py-8">{t("search.no_results")}</p>
              ) : (
                <div class="grid grid-cols-2 gap-3">
                  {products.map((p) => (
                    <ProductCard
                      key={p.id}
                      id={p.id}
                      title={p.title}
                      price={p.price}
                      originalPrice={p.originalPrice}
                      image={p.image}
                      rating={p.rating}
                    />
                  ))}
                </div>
              )
            ) : (
              <div class="space-y-4">
                {store.description && (
                  <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{store.description}</p>
                )}
                <div>
                  <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("store.hours")}</h3>
                  <div class="space-y-1">
                    {store.hours.map((h) => (
                      <div key={h.day} class="flex justify-between text-sm">
                        <span class="text-slate-500">{h.day}</span>
                        <span class="text-slate-700 dark:text-slate-300">{h.open && h.close ? `${h.open} - ${h.close}` : t("store.closed")}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {store.paymentMethods?.length > 0 && (
                  <div>
                    <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("store.payment_methods")}</h3>
                    <div class="flex flex-wrap gap-2">
                      {store.paymentMethods.map((pm) => (
                        <span key={pm} class="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-400">{pm}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <h3 class="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">{t("store.location")}</h3>
                  <div class="h-40 bg-slate-200 dark:bg-slate-700 rounded-xl flex items-center justify-center">
                    <p class="text-xs text-slate-400">{store.location.lat.toFixed(4)}, {store.location.lng.toFixed(4)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div class="p-4 text-center text-slate-400 text-sm pt-8">{t("common.error")}</div>
      )}
    </div>
  );
}
