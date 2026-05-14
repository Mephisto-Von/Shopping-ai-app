import { formatPercentage } from "../utils/formatters";

interface BudgetRingProps {
  spent: number;
  limit: number;
  size?: number;
  strokeWidth?: number;
}

export function BudgetRing({ spent, limit, size = 160, strokeWidth = 12 }: BudgetRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = limit > 0 ? Math.min(spent / limit, 1) : 0;
  const offset = circumference * (1 - percentage);

  let color = "#10b981";
  let status = "on_track";
  if (percentage >= 1) {
    color = "#ef4444";
    status = "over";
  } else if (percentage >= 0.75) {
    color = "#f59e0b";
    status = "at_risk";
  }

  const center = size / 2;

  return (
    <div class="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} class="transform -rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          class="text-slate-100 dark:text-slate-700"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          class="transition-all duration-700 ease-out"
        />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-2xl font-bold" style={{ color }}>
          {formatPercentage(percentage * 100)}
        </span>
        <span class="text-xs text-slate-400 dark:text-slate-500 mt-0.5 capitalize">{status.replace("_", " ")}</span>
      </div>
    </div>
  );
}
