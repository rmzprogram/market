import { Search } from "lucide-react";

export function SearchBox({ defaultValue, className }: { defaultValue?: string; className?: string }) {
  return (
    <form action="/products" className={`relative ${className ?? ""}`} role="search">
      <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4.5 -translate-y-1/2 text-zinc-400" />
      <input
        name="q"
        defaultValue={defaultValue}
        placeholder="ابحث عن منتج، عطر، قهوة..."
        className="input rounded-full bg-zinc-50 ps-10"
        aria-label="بحث"
      />
    </form>
  );
}
