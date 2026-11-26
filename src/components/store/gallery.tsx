"use client";

import { useState } from "react";
import { ProductImage } from "@/components/ui/product-image";
import { cn } from "@/lib/format";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <div className="card aspect-square overflow-hidden">
        <ProductImage src={images[active]} alt={alt} priority />
      </div>
      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setActive(i)}
              className={cn("size-20 overflow-hidden rounded-xl ring-2 transition", i === active ? "ring-primary-600" : "ring-transparent opacity-70 hover:opacity-100")}
              aria-label={`صورة ${i + 1}`}
            >
              <ProductImage src={src} alt={alt} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
