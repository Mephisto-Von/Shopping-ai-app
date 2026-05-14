import { useState, useRef } from "preact/hooks";
import { useTranslation } from "react-i18next";
import { uploadReceipt } from "../utils/api";
import { formatPrice, formatDate } from "../utils/formatters";

interface ScannedItem {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  category: string;
}

interface ScanResult {
  storeName: string;
  totalAmount: number;
  date: string;
  items: ScannedItem[];
  categorizedTotals: Record<string, number>;
  ocrConfidence: number;
}

export function ReceiptScanner() {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"idle" | "scanning" | "result" | "error">("idle");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  const handleCapture = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setMode("scanning");
    try {
      const data = await uploadReceipt(file);
      setResult({
        storeName: data.store_name || "Store",
        totalAmount: data.total_amount || data.total || 0,
        date: data.date || new Date().toISOString().split("T")[0],
        items: (data.items || []).map((i: any) => ({
          name: i.name,
          quantity: i.quantity || 1,
          unitPrice: i.unit_price || i.unitPrice || 0,
          total: i.total || i.total_price || 0,
          category: i.category || "uncategorized",
        })),
        categorizedTotals: data.categorized_totals || {},
        ocrConfidence: data.ocr_confidence || 0,
      });
      setMode("result");
    } catch {
      setMode("error");
      setErrorMsg(t("common.error"));
    }
  };

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-2">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("receipt.title")}</h1>
        <p class="text-sm text-slate-400 mt-1">{t("receipt.subtitle")}</p>
      </div>

      {mode === "idle" && (
        <div class="mx-4 mt-8 flex flex-col items-center">
          <div
            onClick={() => fileInputRef.current?.click()}
            class="w-48 h-48 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
          >
            <svg class="w-12 h-12 text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p class="text-sm text-slate-500 dark:text-slate-400">{t("receipt.tap_to_capture")}</p>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" class="hidden" onChange={handleCapture} />
          <p class="text-xs text-slate-400 mt-4 text-center max-w-xs">{t("receipt.privacy_note")}</p>
        </div>
      )}

      {mode === "scanning" && (
        <div class="mx-4 mt-8 flex flex-col items-center">
          <div class="w-48 h-48 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center animate-pulse">
            {preview && <img src={preview} class="w-full h-full object-cover rounded-2xl opacity-50" />}
          </div>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-4">{t("receipt.scanning_progress")}</p>
          <div class="mt-3 w-48 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div class="h-full bg-blue-500 rounded-full animate-progress" style={{ width: "60%" }} />
          </div>
        </div>
      )}

      {mode === "result" && result && (
        <div class="mx-4 space-y-4">
          <div class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
            <div class="flex justify-between items-center mb-2">
              <h2 class="font-semibold text-slate-800 dark:text-slate-100">{result.storeName}</h2>
              <span class="text-xs text-slate-400">{result.date}</span>
            </div>
            <div class="text-2xl font-bold text-slate-800 dark:text-slate-100">{formatPrice(result.totalAmount)}</div>
            <div class="mt-2 flex items-center gap-2">
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                OCR: {(result.ocrConfidence * 100).toFixed(0)}%
              </span>
              <span class="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                {result.items.length} items
              </span>
            </div>
          </div>

          <div class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
            <h3 class="font-semibold text-slate-800 dark:text-slate-100 mb-3 text-sm">{t("receipt.items")}</h3>
            <div class="space-y-2">
              {result.items.map((item, i) => (
                <div key={i} class="flex justify-between text-sm">
                  <div>
                    <span class="text-slate-800 dark:text-slate-100">{item.name}</span>
                    {item.quantity > 1 && <span class="text-xs text-slate-400 ml-1">x{item.quantity}</span>}
                    <div class="text-[10px] text-slate-400">{item.category}</div>
                  </div>
                  <span class="font-medium text-slate-800 dark:text-slate-100">{formatPrice(item.total)}</span>
                </div>
              ))}
            </div>
          </div>

          <div class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
            <h3 class="font-semibold text-slate-800 dark:text-slate-100 mb-3 text-sm">{t("receipt.category_breakdown")}</h3>
            {Object.entries(result.categorizedTotals).map(([cat, total]) => (
              <div key={cat} class="flex justify-between text-sm mb-1">
                <span class="text-slate-600 dark:text-slate-300 capitalize">{cat}</span>
                <span class="font-medium text-slate-800 dark:text-slate-100">{formatPrice(total)}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => { setMode("idle"); setResult(null); setPreview(null); }}
            class="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            {t("receipt.scan_another")}
          </button>
        </div>
      )}

      {mode === "error" && (
        <div class="mx-4 mt-8 flex flex-col items-center">
          <div class="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
            <svg class="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p class="text-slate-600 dark:text-slate-300 mb-2">{errorMsg}</p>
          <button onClick={() => setMode("idle")} class="px-6 py-2 bg-blue-500 text-white rounded-xl font-medium">
            {t("common.retry")}
          </button>
        </div>
      )}
    </div>
  );
}
