import Link from "next/link";
import { storeConfig } from "@/lib/config";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={storeConfig.name}>
      <span className="grid size-10 place-items-center rounded-xl bg-primary-700 text-white shadow-sm">
        <svg viewBox="0 0 32 32" className="size-6" fill="none" aria-hidden>
          <path d="M6 26V10l10-5 10 5v16" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M12 26v-8h8v8" stroke="#dab673" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={`text-2xl font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>{storeConfig.name}</span>
    </Link>
  );
}
