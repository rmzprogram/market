"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { SearchBox } from "./search-box";

export function MobileMenu({ categories }: { categories: { name: string; slug: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="grid size-11 place-items-center rounded-xl hover:bg-zinc-100 lg:hidden" aria-label="القائمة">
        <Menu className="size-5.5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <nav className="absolute inset-y-0 start-0 flex w-80 max-w-[85vw] flex-col gap-1 overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-bold">القائمة</span>
              <button onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg hover:bg-zinc-100" aria-label="إغلاق">
                <X className="size-5" />
              </button>
            </div>
            <SearchBox className="mb-4" />
            {[{ name: "جميع المنتجات", slug: "" }, ...categories].map((c) => (
              <Link
                key={c.slug}
                href={c.slug ? `/products?category=${c.slug}` : "/products"}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 font-medium hover:bg-zinc-50"
              >
                {c.name}
              </Link>
            ))}
            <hr className="my-3 border-zinc-100" />
            <Link href="/track" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 font-medium hover:bg-zinc-50">
              تتبع طلبك
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
