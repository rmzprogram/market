"use client";

import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/format";

/** صورة منتج مع بديل أنيق عند فشل التحميل */
export function ProductImage({
  src,
  alt,
  className,
  priority,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // إن فشل التحميل قبل اكتمال التهيئة (hydration) لن يُستدعى onError، فنتحقق يدويًا
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);
  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-50 via-sand to-accent-50 text-primary-700/50",
          className,
        )}
        aria-label={alt}
        role="img"
      >
        <ImageOff className="size-7" strokeWidth={1.4} />
        <span className="line-clamp-1 px-3 text-xs font-medium">{alt}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
