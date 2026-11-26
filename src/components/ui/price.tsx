import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/format";

export function Price({
  price,
  compareAt,
  size = "md",
  className,
}: {
  price: number;
  compareAt?: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const discount = compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span
        className={cn(
          "font-bold text-ink",
          size === "sm" && "text-base",
          size === "md" && "text-lg",
          size === "lg" && "text-3xl",
        )}
      >
        {formatPrice(price)}
      </span>
      {discount > 0 && (
        <>
          <span className={cn("text-zinc-400 line-through", size === "lg" ? "text-lg" : "text-sm")}>
            {formatPrice(compareAt!)}
          </span>
          {size === "lg" && <span className="badge bg-rose-50 text-rose-700 ring-rose-600/20">وفّر {discount}٪</span>}
        </>
      )}
    </div>
  );
}
