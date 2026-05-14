import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { useCartStore } from "../stores/cartStore";
import { formatPrice, formatDistance, truncate } from "../utils/formatters";

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  image: string;
  store?: string;
  discount?: number;
  distance?: number;
  inStock?: boolean;
  rating?: number;
  compact?: boolean;
}

export function ProductCard({ id, title, price, originalPrice, image, store, discount, distance, inStock = true, rating, compact }: ProductCardProps) {
  const [, setLocation] = useLocation();
  const { t, i18n } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const isRtl = i18n.dir() === "rtl";

  return (
    <div
      class={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden flex-shrink-0 cursor-pointer transition-transform active:scale-[0.98] ${
        compact ? "w-40" : "w-full"
      }`}
      onClick={() => setLocation(`/product/${id}`)}
    >
      <div class="relative">
        <img
          src={image}
          alt={title}
          class="w-full h-36 object-cover bg-slate-100 dark:bg-slate-700"
          loading="lazy"
        />
        {discount && discount > 0 && (
          <span class={`absolute ${isRtl ? "left-2" : "right-2"} top-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full`}>
            -{discount}%
          </span>
        )}
        {!inStock && (
          <div class="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span class="text-white font-semibold text-sm bg-slate-900/80 px-3 py-1 rounded">{t("product.out_of_stock")}</span>
          </div>
        )}
      </div>
      <div class="p-3">
        <h3 class={`text-sm font-semibold text-slate-800 dark:text-slate-100 ${isRtl ? "text-right" : ""} leading-tight`}>
          {truncate(title, compact ? 30 : 50)}
        </h3>
        {store && (
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{store}</p>
        )}
        <div class="flex items-center gap-2 mt-1.5">
          <span class="text-base font-bold text-blue-600 dark:text-blue-400">{formatPrice(price)}</span>
          {originalPrice && originalPrice > price && (
            <span class="text-xs text-slate-400 line-through">{formatPrice(originalPrice)}</span>
          )}
        </div>
        <div class="flex items-center justify-between mt-2">
          {distance !== undefined && (
            <span class="text-xs text-slate-400 flex items-center gap-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {formatDistance(distance)}
            </span>
          )}
          {rating && (
            <span class="text-xs text-amber-500 flex items-center gap-0.5">
              <svg class="w-3 h-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
              {rating}
            </span>
          )}
        </div>
        {!compact && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              addItem({ id: `cart_${id}`, productId: id, title, price, image, store });
            }}
            disabled={!inStock}
            class={`mt-3 w-full py-2 rounded-lg text-sm font-semibold transition-colors ${
              inStock
                ? "bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700"
                : "bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed"
            }`}
          >
            {t("product.add_to_cart")}
          </button>
        )}
      </div>
    </div>
  );
}
