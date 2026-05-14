import { useState, useRef } from "preact/hooks";
import { useTranslation } from "react-i18next";

interface SimilarProduct {
  id: string;
  title: string;
  price: number;
  image: string;
  similarity: number;
}

export function VisualSearch() {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"idle" | "searching" | "results" | "error">("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [results, setResults] = useState<SimilarProduct[]>([]);

  const handleImageSelect = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setMode("searching");
    await new Promise((r) => setTimeout(r, 1500));
    setResults([
      { id: "1", title: "Blue Canvas Sneakers", price: 2499, image: "https://placehold.co/400x400/3b82f6/ffffff?text=Shoe1", similarity: 0.94 },
      { id: "2", title: "White Casual Shoes", price: 1999, image: "https://placehold.co/400x400/8b5cf6/ffffff?text=Shoe2", similarity: 0.87 },
      { id: "3", title: "Red Running Shoes", price: 3299, image: "https://placehold.co/400x400/ef4444/ffffff?text=Shoe3", similarity: 0.81 },
      { id: "4", title: "Black Formal Shoes", price: 3999, image: "https://placehold.co/400x400/1e293b/ffffff?text=Shoe4", similarity: 0.76 },
    ]);
    setMode("results");
  };

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-2">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("visual_search.title")}</h1>
        <p class="text-sm text-slate-400 mt-1">{t("visual_search.subtitle")}</p>
      </div>

      {mode === "idle" && (
        <div class="mx-4 mt-8 flex flex-col items-center">
          <div
            onClick={() => fileInputRef.current?.click()}
            class="w-48 h-48 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
          >
            <svg class="w-12 h-12 text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p class="text-sm text-slate-500 dark:text-slate-400">{t("visual_search.upload_prompt")}</p>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" class="hidden" onChange={handleImageSelect} />
        </div>
      )}

      {mode === "searching" && (
        <div class="mx-4 mt-8 flex flex-col items-center">
          <div class="w-48 h-48 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center animate-pulse">
            {preview && <img src={preview} class="w-full h-full object-cover rounded-2xl opacity-50" />}
          </div>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-4">{t("visual_search.searching")}</p>
        </div>
      )}

      {mode === "results" && (
        <div class="mx-4 space-y-4">
          <div class="flex gap-4">
            {preview && (
              <div class="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-700">
                <img src={preview} class="w-full h-full object-cover" />
              </div>
            )}
            <div>
              <p class="text-sm font-medium text-slate-800 dark:text-slate-100">{t("visual_search.results_found")}</p>
              <p class="text-xs text-slate-400">{results.length} similar products found</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            {results.map((product) => (
              <div key={product.id} class="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                <img src={product.image} alt={product.title} class="w-full h-36 object-cover" />
                <div class="p-2.5">
                  <p class="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">{product.title}</p>
                  <p class="text-sm font-bold text-blue-500 mt-1">Rs {product.price.toLocaleString()}</p>
                  <div class="flex items-center gap-1 mt-1">
                    <div class="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div class="h-full bg-green-500 rounded-full" style={{ width: `${product.similarity * 100}%` }} />
                    </div>
                    <span class="text-[10px] text-slate-400">{(product.similarity * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => { setMode("idle"); setResults([]); setPreview(null); }}
            class="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            {t("visual_search.new_search")}
          </button>
        </div>
      )}
    </div>
  );
}
