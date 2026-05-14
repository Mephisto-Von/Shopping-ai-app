import { useEffect, useState } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { SearchBar } from "../components/SearchBar";
import { ProductCard } from "../components/ProductCard";
import { CategoryChips } from "../components/CategoryChips";
import { ProductCardSkeleton } from "../components/LoadingSkeleton";
import { searchProducts, type Product } from "../utils/api";

export function Search() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [sort, setSort] = useState("relevance");
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [listening, setListening] = useState(false);

  const sortOptions = [
    { value: "relevance", label: t("search.sort.relevance") },
    { value: "price_asc", label: t("search.sort.price_low") },
    { value: "price_desc", label: t("search.sort.price_high") },
    { value: "distance", label: t("search.sort.distance") },
  ];

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchProducts({ q: query, category: selectedCategory, sort });
        setResults(data.products);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, selectedCategory, sort]);

  const startVoiceSearch = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      return;
    }
    setShowVoiceModal(true);
    setListening(true);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = i18n.language === "ur" ? "ur-PK" : "en-US";
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      setShowVoiceModal(false);
      setListening(false);
    };
    recognition.onerror = () => {
      setShowVoiceModal(false);
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const activeFilters = [selectedCategory].filter(Boolean);
  const hasResults = results.length > 0;

  return (
    <div class="pb-20">
      {/* Search Bar */}
      <div class="px-4 pt-4 pb-2">
        <SearchBar
          value={query}
          onChange={setQuery}
          onMicClick={startVoiceSearch}
        />
        <div class="flex items-center justify-between mt-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            class={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${
              activeFilters.length > 0
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-500"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            {t("search.filters")}
            {activeFilters.length > 0 && (
              <span class="bg-blue-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {activeFilters.length}
              </span>
            )}
          </button>
          <div class="relative">
            <select
              value={sort}
              onChange={(e) => setSort((e.target as HTMLSelectElement).value)}
              class="appearance-none bg-transparent text-sm text-slate-500 dark:text-slate-400 pr-6 py-1 outline-none cursor-pointer"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <svg class={`w-3 h-3 text-slate-400 absolute top-1/2 -translate-y-1/2 ${isRtl ? "left-0" : "right-0"} pointer-events-none`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Filter Drawer */}
      {showFilters && (
        <div class="px-4 pb-2">
          <div class="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">{t("search.filters")}</p>
            <CategoryChips selected={selectedCategory} onSelect={setSelectedCategory} />
          </div>
        </div>
      )}

      {/* Active Filter Chips */}
      {activeFilters.length > 0 && (
        <div class="px-4 pb-2 flex gap-2">
          {selectedCategory && (
            <span class="flex items-center gap-1 text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-full">
              {selectedCategory}
              <button onClick={() => setSelectedCategory(undefined)} class="hover:text-blue-800">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          )}
        </div>
      )}

      {/* Results */}
      <div class="px-4">
        {loading ? (
          <div class="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : query && !hasResults ? (
          <div class="flex flex-col items-center justify-center py-16 text-center">
            <svg class="w-20 h-20 text-slate-300 dark:text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p class="text-slate-500 dark:text-slate-400 text-sm">{t("search.no_results")}</p>
          </div>
        ) : hasResults ? (
          <div class="grid grid-cols-2 gap-3">
            {results.map((p) => (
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
                rating={p.rating}
                inStock={p.inStock}
              />
            ))}
          </div>
        ) : (
          <div class="flex flex-col items-center justify-center py-16 text-center">
            <svg class="w-20 h-20 text-slate-300 dark:text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p class="text-slate-400 dark:text-slate-500 text-sm">{t("search.voice_hint")}</p>
          </div>
        )}
      </div>

      {/* Voice Search Modal */}
      {showVoiceModal && (
        <div class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center" onClick={() => { setShowVoiceModal(false); setListening(false); }}>
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-8 mx-4 max-w-xs w-full text-center" onClick={(e) => e.stopPropagation()}>
            <div class={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${listening ? "bg-red-100 dark:bg-red-900/30 animate-pulse" : "bg-slate-100 dark:bg-slate-700"}`}>
              <svg class={`w-10 h-10 ${listening ? "text-red-500" : "text-slate-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <p class="text-sm text-slate-600 dark:text-slate-300">{listening ? t("search.voice_hint") : "..."}</p>
          </div>
        </div>
      )}
    </div>
  );
}
