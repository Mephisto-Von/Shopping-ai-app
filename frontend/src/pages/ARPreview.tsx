import { useState } from "preact/hooks";
import { useTranslation } from "react-i18next";

const MODELS = [
  { id: "sofa", name: "Modern Sofa Set", color: "Royal Blue", price: 45000 },
  { id: "table", name: "Dining Table", color: "Walnut Brown", price: 35000 },
  { id: "lamp", name: "Floor Lamp", color: "Matte Black", price: 8500 },
];

const COLORS = [
  { name: "Royal Blue", hex: "#1e40af" },
  { name: "Forest Green", hex: "#166534" },
  { name: "Walnut Brown", hex: "#7c2d12" },
  { name: "Matte Black", hex: "#1c1917" },
  { name: "Ivory White", hex: "#f5f5f0" },
];

export function ARPreview() {
  const { t } = useTranslation();
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [arSupported] = useState(() => "xr" in navigator || "XR" in window);

  return (
    <div class="pb-20">
      <div class="px-4 pt-4 pb-2">
        <h1 class="text-lg font-bold text-slate-800 dark:text-slate-100">{t("ar.title")}</h1>
        <p class="text-sm text-slate-400 mt-1">{t("ar.subtitle")}</p>
      </div>

      {/* AR Viewer */}
      <div class="mx-4 h-72 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-2xl flex items-center justify-center mb-4 border border-slate-200 dark:border-slate-700">
        <div class="text-center">
          <div class="w-24 h-24 mx-auto mb-3 rounded-2xl" style={{ backgroundColor: selectedColor.hex }} />
          <p class="text-sm font-medium text-slate-700 dark:text-slate-300">{selectedModel.name}</p>
          <p class="text-xs text-slate-400">{selectedColor.name}</p>
          {arSupported ? (
            <button class="mt-3 px-4 py-2 bg-blue-500 text-white rounded-xl text-xs font-medium">
              {t("ar.view_in_room")}
            </button>
          ) : (
            <p class="mt-3 text-xs text-amber-500">{t("ar.not_supported")}</p>
          )}
        </div>
      </div>

      {/* Model Selector */}
      <div class="mx-4 mb-4">
        <h3 class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t("ar.select_model")}</h3>
        <div class="flex gap-2 overflow-x-auto scrollbar-hide">
          {MODELS.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedModel(model)}
              class={`flex-shrink-0 px-4 py-2 rounded-xl border text-sm transition-all ${
                selectedModel.id === model.id
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              {model.name}
            </button>
          ))}
        </div>
      </div>

      {/* Color Selector */}
      <div class="mx-4 mb-4">
        <h3 class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{t("ar.select_color")}</h3>
        <div class="flex gap-3">
          {COLORS.map((color) => (
            <button
              key={color.name}
              onClick={() => setSelectedColor(color)}
              class={`w-10 h-10 rounded-full border-2 transition-all ${
                selectedColor.name === color.name ? "border-blue-500 scale-110" : "border-transparent"
              }`}
              style={{ backgroundColor: color.hex }}
              title={color.name}
            />
          ))}
        </div>
      </div>

      {/* Product Info */}
      <div class="mx-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
        <div class="flex justify-between items-center mb-2">
          <h3 class="font-semibold text-slate-800 dark:text-slate-100">{selectedModel.name}</h3>
          <span class="text-lg font-bold text-blue-500">Rs {selectedModel.price.toLocaleString()}</span>
        </div>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-3">{t("ar.color")}: {selectedColor.name}</p>
        <div class="flex gap-2">
          <button class="flex-1 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors">
            {t("ar.add_to_cart")}
          </button>
          <button class="flex-1 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            {t("ar.share")}
          </button>
        </div>
      </div>
    </div>
  );
}
