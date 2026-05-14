import { useTranslation } from "react-i18next";
import { formatPrice } from "../utils/formatters";

interface PriceRow {
  store: string;
  price: number;
  inStock: boolean;
  deliveryEta: string;
  trustBadge?: string;
}

interface PriceComparisonProps {
  prices: PriceRow[];
}

export function PriceComparison({ prices }: PriceComparisonProps) {
  const { t } = useTranslation();
  const bestPrice = Math.min(...prices.filter((p) => p.inStock).map((p) => p.price));

  return (
    <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
        <h3 class="font-semibold text-sm text-slate-800 dark:text-slate-100">{t("product.compare_price")}</h3>
      </div>
      <div class="divide-y divide-slate-100 dark:divide-slate-700">
        {prices.map((row, i) => {
          const isBest = row.inStock && row.price === bestPrice;
          return (
            <div
              key={i}
              class={`flex items-center px-4 py-3 gap-3 ${isBest ? "bg-green-50 dark:bg-green-900/20" : ""}`}
            >
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="text-sm font-medium text-slate-800 dark:text-slate-100">{row.store}</span>
                  {row.trustBadge && (
                    <span class="text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded">
                      {row.trustBadge}
                    </span>
                  )}
                  {isBest && (
                    <span class="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded font-medium">
                      Best
                    </span>
                  )}
                </div>
                <p class="text-xs text-slate-400 mt-0.5">{row.deliveryEta}</p>
              </div>
              <div class="text-right">
                <p class={`text-sm font-bold ${isBest ? "text-green-600 dark:text-green-400" : "text-slate-700 dark:text-slate-300"}`}>
                  {formatPrice(row.price)}
                </p>
                <p class={`text-xs ${row.inStock ? "text-green-500" : "text-red-400"}`}>
                  {row.inStock ? t("product.in_stock") : t("product.out_of_stock")}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
