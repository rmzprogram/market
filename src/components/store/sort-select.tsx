"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ options, value }: { options: { value: string; label: string }[]; value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <select
      aria-label="ترتيب حسب"
      className="input w-auto py-2"
      value={value}
      onChange={(e) => {
        const next = new URLSearchParams(params.toString());
        next.set("sort", e.target.value);
        router.push(`/products?${next.toString()}`);
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
