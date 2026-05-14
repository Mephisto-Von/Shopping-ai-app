interface LoadingSkeletonProps {
  width?: string;
  height?: string;
  count?: number;
  shape?: "rect" | "circle";
  className?: string;
}

export function LoadingSkeleton({ width = "100%", height = "1rem", count = 1, shape = "rect", className = "" }: LoadingSkeletonProps) {
  const items = Array.from({ length: count });
  const baseClass = `skeleton-shimmer rounded-lg ${className}`;
  const style: Record<string, string> = { width, height };
  if (shape === "circle") {
    style.borderRadius = "50%";
    style.width = height;
  }

  return (
    <>
      {items.map((_, i) => (
        <div key={i} class={baseClass} style={style} />
      ))}
    </>
  );
}

export function ProductCardSkeleton() {
  return (
    <div class="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700 w-40 flex-shrink-0">
      <div class="w-full h-36 skeleton-shimmer" />
      <div class="p-3 space-y-2">
        <div class="h-3 w-3/4 skeleton-shimmer rounded" />
        <div class="h-3 w-1/2 skeleton-shimmer rounded" />
        <div class="h-5 w-2/3 skeleton-shimmer rounded" />
        <div class="h-8 w-full skeleton-shimmer rounded-lg" />
      </div>
    </div>
  );
}

export function ListItemSkeleton() {
  return (
    <div class="flex items-center gap-3 p-4">
      <div class="w-12 h-12 skeleton-shimmer rounded-lg flex-shrink-0" />
      <div class="flex-1 space-y-2">
        <div class="h-3 w-3/4 skeleton-shimmer rounded" />
        <div class="h-3 w-1/2 skeleton-shimmer rounded" />
      </div>
    </div>
  );
}
