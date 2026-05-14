import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation, useRoute } from "wouter";
import { getSellerProfile, getStoreProducts, type SellerProfile, type Product } from "../utils/api";
import { ProductCard } from "../components/ProductCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";

export function SellerProfilePage() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/seller/:id");
  const sellerId = params?.id;
  const [seller, setSeller] = useState<SellerProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"products" | "reviews" | "about">("products");

  useEffect(() => {
    if (!sellerId) { setLoading(false); return; }
    Promise.all([
      getSellerProfile(sellerId).then(setSeller).catch(() => {}),
      getStoreProducts(sellerId).then((r) => setProducts(r.products)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [sellerId]);

  if (!sellerId) {
    return <div class="pb-20 p-4 text-center text-sm text-slate-400 pt-16">{t("common.error")}</div>;
  }

  return (
    <div class="pb-20">
      {loading ? (
        <div class="p-4 space-y-4">
          <LoadingSkeleton height="12rem" className="rounded-2xl" />
          <LoadingSkeleton height="1.5rem" width="60%" />
          <LoadingSkeleton height="1rem" width="40%" />
          <LoadingSkeleton height="8rem" className="rounded-xl" />
        </div>
      ) : seller ? (
        <>
          <div class="relative h-40 bg-gradient-to-br from-blue-400 to-purple-500">
            <button onClick={() => setLocation("/search")} class="absolute top-4 left-4 p-2 bg-white/90 backdrop-blur rounded-xl shadow-sm">
              <svg class="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            {seller.coverImage && <img src={seller.coverImage} alt="" class="w-full h-full object-cover" />}
          </div>

          <div class="px-4 -mt-10 relative z-10">
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <div class="flex items-start gap-4">
                <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center shrink-0 overflow-hidden">
                  {seller.avatar ? <img src={seller.avatar} alt="" class="w-full h-full object-cover" /> : <span class="text-2xl font-bold text-white">{seller.name.charAt(0)}</span>}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100 truncate">{seller.name}</h1>
                    {seller.verified && (
                      <svg class="w-4 h-4 text-blue-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <div class="flex items-center gap-3 text-xs text-slate-500">
                    <span class="flex items-center gap-1">
                      <svg class="w-3.5 h-3.5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {seller.rating} ({seller.totalReviews})
                    </span>
                    <span>{seller.totalProducts} {t("seller.products").toLowerCase()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="px-4 mt-4 flex gap-2">
            <button class="flex-1 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {t("seller.call")}
            </button>
            <button class="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              {t("seller.chat")}
            </button>
          </div>

          <div class="px-4 mt-4 border-b border-slate-100 dark:border-slate-700">
            <div class="flex gap-4">
              {(["products", "about"] as const).map((key) => (
                <button key={key} onClick={() => setTab(key)} class={`pb-2 text-sm font-medium border-b-2 transition-colors ${tab === key ? "text-blue-500 border-blue-500" : "text-slate-400 border-transparent"}`}>
                  {t(`seller.${key}`)}
                </button>
              ))}
            </div>
          </div>

          <div class="px-4 mt-4">
            {tab === "products" ? (
              products.length === 0 ? (
                <p class="text-center text-sm text-slate-400 py-8">{t("seller.no_products")}</p>
              ) : (
                <div class="grid grid-cols-2 gap-3">
                  {products.map((p) => (
                    <ProductCard key={p.id} id={p.id} title={p.title} price={p.price} originalPrice={p.originalPrice} image={p.image} rating={p.rating} />
                  ))}
                </div>
              )
            ) : (
              <div class="space-y-4">
                {seller.description && <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{seller.description}</p>}
                <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
                  <div class="flex justify-between px-4 py-3 text-sm">
                    <span class="text-slate-500">{t("seller.joined")}</span>
                    <span class="text-slate-700 dark:text-slate-300">{new Date(seller.joinedDate).toLocaleDateString()}</span>
                  </div>
                  <div class="flex justify-between px-4 py-3 text-sm">
                    <span class="text-slate-500">{t("seller.response_rate")}</span>
                    <span class="text-slate-700 dark:text-slate-300">{Math.round(seller.responseRate * 100)}%</span>
                  </div>
                  <div class="flex justify-between px-4 py-3 text-sm">
                    <span class="text-slate-500">{t("seller.response_time")}</span>
                    <span class="text-slate-700 dark:text-slate-300">{seller.responseTime}</span>
                  </div>
                  {seller.badges?.length > 0 && (
                    <div class="px-4 py-3">
                      <div class="flex flex-wrap gap-2">
                        {seller.badges.map((b) => <span key={b} class="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-400">{b}</span>)}
                      </div>
                    </div>
                  )}
                </div>
                <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4">
                  <p class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{t("seller.contact")}</p>
                  <p class="text-sm text-slate-500">{seller.phone}</p>
                  <p class="text-sm text-slate-500">{seller.address}</p>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div class="p-4 text-center text-sm text-slate-400 pt-8">{t("common.error")}</div>
      )}
    </div>
  );
}
