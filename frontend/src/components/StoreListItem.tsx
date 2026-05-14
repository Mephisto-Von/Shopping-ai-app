import { useTranslation } from "react-i18next";
import { formatPrice, formatDistance } from "../utils/formatters";

interface StoreListItemProps {
  name: string;
  distance: number;
  price: number;
  inStock: boolean;
  stockCount?: number;
  trustBadge?: string;
  onDirections?: () => void;
}

export function StoreListItem({ name, distance, price, inStock, stockCount, trustBadge, onDirections }: StoreListItemProps) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  return (
    <div class="flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 last:border-b-0">
      <div class="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
        <svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="text-sm font-medium text-slate-800 dark:text-slate-100">{name}</span>
          {trustBadge && (
            <span class="text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded font-medium">
              {trustBadge}
            </span>
          )}
        </div>
        <div class="flex items-center gap-3 mt-0.5">
          <span class="text-xs text-slate-400 flex items-center gap-0.5">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {formatDistance(distance)}
          </span>
          <span class="text-xs text-slate-400">
            {stockCount !== undefined ? `${stockCount} in stock` : ""}
          </span>
        </div>
      </div>
      <div class={`text-right ${isRtl ? "text-left" : "text-right"}`}>
        <p class="text-sm font-bold text-slate-800 dark:text-slate-100">{formatPrice(price)}</p>
        <p class={`text-xs ${inStock ? "text-green-500" : "text-red-400"}`}>
          {inStock ? t("product.in_stock") : t("product.out_of_stock")}
        </p>
      </div>
      {onDirections && (
        <button
          onClick={onDirections}
          class="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </button>
      )}
    </div>
  );
}
