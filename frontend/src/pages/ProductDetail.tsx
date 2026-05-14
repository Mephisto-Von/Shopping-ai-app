import { useEffect, useState } from "preact/hooks";
import { useRoute, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { PriceComparison } from "../components/PriceComparison";
import { formatPrice, formatDate } from "../utils/formatters";
import { getProductDetail, type Product } from "../utils/api";
import { useCartStore } from "../stores/cartStore";
import { LoadingSkeleton } from "../components/LoadingSkeleton";

export function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const [, setLocation] = useLocation();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const addItem = useCartStore((s) => s.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showSpecs, setShowSpecs] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    getProductDetail(params.id)
      .then(setProduct)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params?.id]);

  if (loading) {
    return (
      <div class="p-4 space-y-4 pb-20">
        <div class="w-full h-64 skeleton-shimmer rounded-xl" />
        <div class="h-6 w-3/4 skeleton-shimmer rounded" />
        <div class="h-8 w-1/3 skeleton-shimmer rounded" />
        <div class="h-4 w-1/2 skeleton-shimmer rounded" />
      </div>
    );
  }

  if (!product) {
    return (
      <div class="flex flex-col items-center justify-center py-20 pb-20">
        <p class="text-slate-400">{t("common.error")}</p>
        <button onClick={() => setLocation("/")} class="mt-4 text-blue-500 text-sm font-medium">{t("common.retry")}</button>
      </div>
    );
  }

  const images = product.images || [product.image, product.image, product.image];
  const priceData = [
    { store: "TechMart", price: product.price, inStock: true, deliveryEta: "2-3 days", trustBadge: "Verified" },
    { store: "City Electronics", price: Math.round(product.price * 1.05), inStock: true, deliveryEta: "3-5 days" },
    { store: "Online Bazaar", price: Math.round(product.price * 0.95), inStock: product.inStock, deliveryEta: "1-2 days", trustBadge: "Best Seller" },
  ];

  return (
    <div class="pb-24">
      {/* Back Button */}
      <div class="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div class="flex items-center justify-between px-4 py-3">
          <button onClick={() => setLocation(-1 as any)} class="p-2 -ml-2 text-slate-600 dark:text-slate-300">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={isRtl ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"} />
            </svg>
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: product.title, url: window.location.href });
              }
            }}
            class="p-2 text-slate-600 dark:text-slate-300"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <div class="relative">
        <img
          src={images[activeImage]}
          alt={product.title}
          class="w-full aspect-square object-cover bg-slate-100 dark:bg-slate-800"
        />
        {product.discount && (
          <span class={`absolute ${isRtl ? "left-3" : "right-3"} top-3 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full`}>
            -{product.discount}%
          </span>
        )}
        <div class="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(i)}
              class={`w-2 h-2 rounded-full transition-all ${i === activeImage ? "bg-white w-4" : "bg-white/50"}`}
            />
          ))}
        </div>
      </div>

      {/* Product Info */}
      <div class="px-4 pt-4">
        {product.store && (
          <p class="text-xs text-blue-500 font-medium mb-1">{product.store}</p>
        )}
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{product.title}</h1>
        <div class="flex items-center gap-2 mt-1">
          <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span class="text-sm text-slate-400 line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        <div class="flex items-center gap-3 mt-2">
          <span class={`text-sm font-medium ${product.inStock ? "text-green-500" : "text-red-400"}`}>
            {product.inStock ? t("product.in_stock") : t("product.out_of_stock")}
          </span>
          {product.rating && (
            <span class="text-sm text-amber-500 flex items-center gap-1">
              <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
              {product.rating} ({product.reviews} {t("product.reviews")})
            </span>
          )}
        </div>
      </div>

      {/* Price Comparison */}
      <div class="px-4 mt-4">
        <PriceComparison prices={priceData} />
      </div>

      {/* Check Nearby Stores */}
      <div class="px-4 mt-3">
        <button
          onClick={() => setLocation(`/nearby?product=${product.id}`)}
          class="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {t("product.check_nearby")}
        </button>
      </div>

      {/* Specifications */}
      {product.specs && Object.keys(product.specs).length > 0 && (
        <div class="px-4 mt-4">
          <button
            onClick={() => setShowSpecs(!showSpecs)}
            class="w-full flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700"
          >
            <span class="font-semibold text-sm text-slate-800 dark:text-slate-100">{t("product.specs")}</span>
            <svg class={`w-4 h-4 text-slate-400 transition-transform ${showSpecs ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showSpecs && (
            <div class="py-3 space-y-2">
              {Object.entries(product.specs).map(([key, val]) => (
                <div key={key} class="flex justify-between text-sm">
                  <span class="text-slate-500 dark:text-slate-400">{key}</span>
                  <span class="text-slate-800 dark:text-slate-100 font-medium">{val}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Summary */}
      {product.aiSummary && (
        <div class="mx-4 mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl border border-blue-100 dark:border-blue-900/30">
          <div class="flex items-center gap-2 mb-2">
            <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span class="text-sm font-semibold text-blue-600 dark:text-blue-400">{t("product.ai_summary")}</span>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{product.aiSummary}</p>
        </div>
      )}

      {/* Reviews */}
      <div class="px-4 mt-4">
        <h3 class="font-semibold text-sm text-slate-800 dark:text-slate-100 mb-3">{t("product.reviews")}</h3>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} class="flex gap-3 py-3 border-b border-slate-100 dark:border-slate-700 last:border-b-0">
            <div class="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500">
              U{i + 1}
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2">
                <span class="text-sm font-medium text-slate-800 dark:text-slate-100">User {i + 1}</span>
                <span class="text-xs text-amber-500">{Array(5).fill("★").join("")}</span>
              </div>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Great product! Really satisfied with the quality and delivery.
              </p>
              <p class="text-xs text-slate-400 mt-1">{formatDate(new Date(Date.now() - i * 86400000))}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA Buttons */}
      <div class="fixed bottom-16 left-0 right-0 p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700">
        <div class="flex gap-3 max-w-lg mx-auto">
          <button
            onClick={() => {
              addItem({ id: `cart_${product.id}`, productId: product.id, title: product.title, price: product.price, image: product.image, store: product.store });
              setLocation("/cart");
            }}
            class="flex-1 py-3 bg-blue-500 text-white rounded-xl font-semibold text-sm hover:bg-blue-600 active:bg-blue-700 transition-colors"
          >
            {t("product.buy_now")}
          </button>
          <button
            onClick={() => addItem({ id: `cart_${product.id}`, productId: product.id, title: product.title, price: product.price, image: product.image, store: product.store })}
            class="flex-1 py-3 border-2 border-blue-500 text-blue-500 rounded-xl font-semibold text-sm hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          >
            {t("product.add_to_cart")}
          </button>
        </div>
      </div>
    </div>
  );
}
