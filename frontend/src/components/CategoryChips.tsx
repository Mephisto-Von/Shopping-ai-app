import { useTranslation } from "react-i18next";

const categories = [
  { id: "electronics", emoji: "📱" },
  { id: "grocery", emoji: "🛒" },
  { id: "fashion", emoji: "👗" },
  { id: "baby", emoji: "🍼" },
  { id: "sports", emoji: "⚽" },
  { id: "home", emoji: "🏠" },
  { id: "beauty", emoji: "💄" },
  { id: "books", emoji: "📚" },
] as const;

interface CategoryChipsProps {
  selected?: string;
  onSelect: (id: string | undefined) => void;
}

export function CategoryChips({ selected, onSelect }: CategoryChipsProps) {
  const { t } = useTranslation();

  return (
    <div class="flex gap-2 overflow-x-auto scrollbar-hide py-2 px-4 -mx-4">
      {categories.map((cat) => {
        const isActive = selected === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(isActive ? undefined : cat.id)}
            class={`flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 rounded-full text-sm font-medium transition-all flex-shrink-0 ${
              isActive
                ? "bg-blue-500 text-white shadow-md shadow-blue-500/30"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            <span class="text-base">{cat.emoji}</span>
            <span>{t(`category.${cat.id}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
