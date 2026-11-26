export function Steps({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["السلة", "بيانات الشحن", "الدفع", "تأكيد الطلب"];
  return (
    <ol className="mx-auto mb-10 flex max-w-2xl items-center">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <span
              className={`grid size-8 place-items-center rounded-full text-sm font-bold ${
                i < current ? "bg-primary-700 text-white" : i === current ? "bg-primary-700 text-white ring-4 ring-primary-100" : "bg-zinc-200 text-zinc-500"
              }`}
            >
              {i < current ? "✓" : i + 1}
            </span>
            <span className={`text-xs whitespace-nowrap ${i <= current ? "font-semibold text-ink" : "text-zinc-500"}`}>{s}</span>
          </div>
          {i < steps.length - 1 && <div className={`mx-2 mb-5 h-0.5 flex-1 ${i < current ? "bg-primary-600" : "bg-zinc-200"}`} />}
        </li>
      ))}
    </ol>
  );
}
