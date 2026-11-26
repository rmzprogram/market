import { Star } from "lucide-react";

export function Stars({ rating, count, size = "sm" }: { rating: number; count?: number; size?: "sm" | "md" }) {
  const value = rating / 10;
  const icon = size === "sm" ? "size-3.5" : "size-4";
  return (
    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
      <div className="flex items-center gap-0.5" aria-label={`التقييم ${value} من 5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={`${icon} ${i <= Math.round(value) ? "fill-accent-400 text-accent-400" : "fill-zinc-200 text-zinc-200"}`}
          />
        ))}
      </div>
      <span className="font-medium text-zinc-700">{value.toFixed(1)}</span>
      {count != null && <span>({count})</span>}
    </div>
  );
}
