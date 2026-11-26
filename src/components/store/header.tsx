import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";
import { CartButton } from "./cart-button";
import { MobileMenu } from "./mobile-menu";

export function Header({ categories, announcement }: { categories: { name: string; slug: string }[]; announcement?: string }) {
  return (
    <>
      {announcement && (
        <div className="bg-primary-900 px-4 py-2 text-center text-xs font-medium text-primary-50 sm:text-sm">{announcement}</div>
      )}
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/85 backdrop-blur-lg">
        <div className="container-page flex h-18 items-center gap-4">
          <MobileMenu categories={categories} />
          <Logo />
          <SearchBox className="mx-auto hidden w-full max-w-md md:block" />
          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <Link href="/track" className="hidden items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 sm:flex">
              <PackageSearch className="size-5" />
              تتبع طلبك
            </Link>
            <CartButton />
          </div>
        </div>
        <nav className="hidden border-t border-zinc-100 lg:block">
          <div className="container-page flex h-12 items-center gap-1 text-sm">
            <Link href="/products" className="rounded-lg px-3 py-1.5 font-semibold text-primary-700 hover:bg-primary-50">
              جميع المنتجات
            </Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="rounded-lg px-3 py-1.5 font-medium text-zinc-600 hover:bg-zinc-100 hover:text-ink">
                {c.name}
              </Link>
            ))}
            <Link href="/products?sort=discount" className="ms-auto rounded-lg px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50">
              العروض 🔥
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}
