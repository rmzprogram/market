import { formatPrice } from "@/lib/format";

/** مخطط أعمدة بسيط بـ SVG — بدون مكتبات خارجية */
export function SalesChart({ data }: { data: { day: string; revenue: number; orders: number }[] }) {
  const max = Math.max(...data.map((d) => d.revenue), 1);
  const nice = niceMax(max);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * nice);
  return (
    <div className="flex gap-3">
      <div className="flex h-56 flex-col-reverse justify-between pb-6 text-[11px] text-zinc-400 tabular-nums">
        {ticks.map((t) => <span key={t}>{formatPrice(t, { symbol: false })}</span>)}
      </div>
      <div className="relative flex-1">
        <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
          {ticks.map((t) => <div key={t} className="border-t border-dashed border-zinc-100" />)}
        </div>
        <div className="relative flex h-56 items-end gap-1.5 sm:gap-2" dir="ltr">
          {data.map((d) => {
            const h = (d.revenue / nice) * 100;
            const [, mm, dd] = d.day.split("-");
            const label = `${Number(dd)}/${Number(mm)}`;
            return (
              <div key={d.day} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg bg-ink px-2.5 py-1.5 text-center text-xs whitespace-nowrap text-white shadow-lg group-hover:block" dir="rtl">
                  <b>{formatPrice(d.revenue)}</b>
                  <span className="block text-white/70">{d.orders} طلبات · {label}</span>
                </div>
                <div className="flex w-full flex-1 items-end pb-6">
                  <div
                    className="w-full rounded-t-md bg-primary-600 transition group-hover:bg-primary-700"
                    style={{ height: `${Math.max(h, d.revenue ? 2 : 0)}%` }}
                  />
                </div>
                <span className="absolute bottom-0 text-[10px] text-zinc-400">{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function niceMax(v: number) {
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * exp;
}
