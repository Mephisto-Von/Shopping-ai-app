import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { ProductCard } from "../components/ProductCard";
import { CategoryChips } from "../components/CategoryChips";
import { BudgetRing } from "../components/BudgetRing";
import { ProductCardSkeleton } from "../components/LoadingSkeleton";
import { formatPrice, getTimeBasedGreeting } from "../utils/formatters";
import { getRecommendations } from "../utils/api";
import type { Product } from "../utils/api";
import { useCartStore } from "../stores/cartStore";

export function Home() {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [recommended, setRecommended] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const isRtl = i18n.dir() === "rtl";
  const cartTotal = useCartStore((s) => s.total());

  useEffect(() => {
    getRecommendations("current")
      .then((data) => setRecommended(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const nearbyDeals: Product[] = [
    { id: "1", title: "Wireless Headphones", price: 2999, originalPrice: 4999, image: "https://placehold.co/400x400/3b82f6/ffffff?text=Headphones", store: "TechMart", discount: 40, distance: 1.2, category: "electronics", description: "", rating: 4.5, reviews: 128, inStock: true },
    { id: "2", title: "Organic Honey Jar", price: 450, originalPrice: 650, image: "https://placehold.co/400x400/10b981/ffffff?text=Honey", store: "Fresh Foods", discount: 30, distance: 0.8, category: "grocery", description: "", rating: 4.8, reviews: 89, inStock: true },
    { id: "3", title: "Running Shoes", price: 5499, originalPrice: 7999, image: "https://placehold.co/400x400/8b5cf6/ffffff?text=Shoes", store: "Shoe Palace", discount: 31, distance: 2.5, category: "sports", description: "", rating: 4.3, reviews: 256, inStock: true },
  ];

  const popularItems: Product[] = [
    { id: "4", title: "Smart Watch Pro", price: 8499, image: "https://placehold.co/400x400/f59e0b/ffffff?text=Watch", store: "Gadget Hub", category: "electronics", description: "", rating: 4.6, reviews: 342, inStock: true },
    { id: "5", title: "Baby Diapers Pack", price: 1299, image: "https://placehold.co/400x400/ec4899/ffffff?text=Diapers", store: "Baby World", category: "baby", description: "", rating: 4.9, reviews: 512, inStock: true },
  ];

  const budgetSpent = 18500;
  const budgetLimit = 25000;

  return (
    <div class="pb-20">
      {/* Header */}
      <div class="px-4 pt-6 pb-4">
        <div class="flex items-center justify-between mb-1">
          <h1 class="text-xl font-bold text-slate-800 dark:text-slate-100">
            {getTimeBasedGreeting()}, <span class="text-blue-500">Shoppers!</span>
          </h1>
          <button
            onClick={() => setLocation("/chat")}
            class="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-500 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </button>
        </div>
        <p class="text-sm text-slate-500 dark:text-slate-400">{t("home.title")}</p>
      </div>

      {/* Categories */}
      <CategoryChips selected={selectedCategory} onSelect={setSelectedCategory} />

      {/* Recommended */}
      <section class="mt-4 px-4">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-semibold text-slate-800 dark:text-slate-100">{t("home.recommended")}</h2>
          <button onClick={() => setLocation("/search")} class="text-xs text-blue-500 font-medium">
            See all
          </button>
        </div>
        <div class={`flex gap-3 overflow-x-auto scrollbar-hide pb-2 ${isRtl ? "flex-row-reverse" : ""}`}>
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : recommended.slice(0, 6).map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  title={p.title}
                  price={p.price}
                  originalPrice={p.originalPrice}
                  image={p.image}
                  store={p.store}
                  discount={p.discount}
                  rating={p.rating}
                  compact
                />
              ))}
        </div>
      </section>

      {/* Best Deals Nearby */}
      <section class="mt-6 px-4">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-semibold text-slate-800 dark:text-slate-100">{t("home.nearby_deals")}</h2>
          <button onClick={() => setLocation("/nearby")} class="text-xs text-blue-500 font-medium">
            View map
          </button>
        </div>
        <div class={`flex gap-3 overflow-x-auto scrollbar-hide pb-2 ${isRtl ? "flex-row-reverse" : ""}`}>
          {nearbyDeals.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              price={p.price}
              originalPrice={p.originalPrice}
              image={p.image}
              store={p.store}
              discount={p.discount}
              distance={p.distance}
              compact
            />
          ))}
        </div>
      </section>

      {/* Budget Summary */}
      <section class="mt-6 mx-4 p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl border border-blue-100 dark:border-blue-900/30">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-semibold text-slate-800 dark:text-slate-100">{t("home.budget_summary")}</h2>
          <button onClick={() => setLocation("/budget")} class="text-xs text-blue-500 font-medium">
            Manage
          </button>
        </div>
        <div class="flex items-center gap-6">
          <BudgetRing spent={budgetSpent} limit={budgetLimit} size={100} strokeWidth={8} />
          <div class="flex-1">
            <div class="flex justify-between text-sm mb-1">
              <span class="text-slate-500 dark:text-slate-400">{t("budget.spent")}</span>
              <span class="font-semibold text-slate-800 dark:text-slate-100">{formatPrice(budgetSpent)}</span>
            </div>
            <div class="flex justify-between text-sm mb-1">
              <span class="text-slate-500 dark:text-slate-400">{t("budget.remaining")}</span>
              <span class="font-semibold text-green-500">{formatPrice(budgetLimit - budgetSpent)}</span>
            </div>
            <div class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full mt-2 overflow-hidden">
              <div
                class="h-full bg-blue-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((budgetSpent / budgetLimit) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Popular in Your Area */}
      <section class="mt-6 px-4">
        <h2 class="font-semibold text-slate-800 dark:text-slate-100 mb-3">{t("home.popular_area")}</h2>
        <div class="grid grid-cols-2 gap-3">
          {popularItems.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              price={p.price}
              image={p.image}
              store={p.store}
              rating={p.rating}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
