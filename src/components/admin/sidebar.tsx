"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Package, ShoppingCart, Users, TicketPercent, Settings, LogOut, ExternalLink, Menu, X, FolderTree } from "lucide-react";
import { cn } from "@/lib/format";
import { logoutAction } from "@/app/admin/actions";

const links = [
  { href: "/admin", label: "الرئيسية", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "التصنيفات", icon: FolderTree },
  { href: "/admin/customers", label: "العملاء", icon: Users },
  { href: "/admin/coupons", label: "الكوبونات", icon: TicketPercent },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

export function Sidebar({ storeName, email, pendingCount }: { storeName: string; email: string; pendingCount: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex h-full flex-col gap-1 p-4">
      <div className="mb-6 flex items-center gap-2.5 px-2 pt-2">
        <span className="grid size-9 place-items-center rounded-lg bg-accent-400 text-sm font-bold text-primary-950">{storeName.charAt(0)}</span>
        <div>
          <p className="font-bold text-white">{storeName}</p>
          <p className="text-xs text-primary-200/70">لوحة التاجر</p>
        </div>
      </div>
      {links.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              active ? "bg-white/10 text-white" : "text-primary-100/70 hover:bg-white/5 hover:text-white",
            )}
          >
            <l.icon className="size-5" />
            {l.label}
            {l.href === "/admin/orders" && pendingCount > 0 && (
              <span className="ms-auto rounded-full bg-accent-400 px-2 py-0.5 text-xs font-bold text-primary-950">{pendingCount}</span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-primary-100/70 hover:bg-white/5 hover:text-white">
          <ExternalLink className="size-5" /> عرض المتجر
        </Link>
        <form action={logoutAction}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-primary-100/70 hover:bg-white/5 hover:text-white">
            <LogOut className="size-5" /> تسجيل الخروج
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-xs text-primary-200/50" dir="ltr">{email}</p>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-4 lg:hidden">
        <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg hover:bg-zinc-100" aria-label="القائمة"><Menu className="size-5" /></button>
        <span className="font-bold">{storeName}</span>
        <span className="size-10" />
      </div>
      <aside className="fixed inset-y-0 start-0 hidden w-64 bg-primary-950 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 start-0 w-64 bg-primary-950">
            <button onClick={() => setOpen(false)} className="absolute end-3 top-3 text-white" aria-label="إغلاق"><X className="size-5" /></button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
