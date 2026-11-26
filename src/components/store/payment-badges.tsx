const methods = [
  { name: "مدى", className: "text-[#259bd6]" },
  { name: "VISA", className: "text-[#1a1f71] italic tracking-wider" },
  { name: "Mastercard", className: "text-[#eb001b]" },
  { name: " Pay", className: "text-black" },
  { name: "STC pay", className: "text-[#4f008c]" },
];

export function PaymentBadges({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="طرق الدفع المتاحة">
      {methods.map((m) => (
        <span key={m.name} className={`rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-extrabold ${m.className}`} dir="ltr">
          {m.name}
        </span>
      ))}
    </div>
  );
}
