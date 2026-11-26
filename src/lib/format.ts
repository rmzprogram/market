/** تحويل الهللة إلى نص بالريال */
export function formatPrice(halalas: number, opts: { symbol?: boolean } = {}) {
  const value = halalas / 100;
  const text = new Intl.NumberFormat("ar-SA-u-nu-latn", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  return opts.symbol === false ? text : `${text} ر.س`;
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("ar-SA-u-nu-latn").format(n);
}

export function formatDate(d: Date | string, withTime = false) {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Riyadh",
  }).format(date);
}

export function orderNumber(n: number) {
  return `#${10000 + n}`;
}

/** ريال -> هللة */
export function toHalalas(riyal: number | string) {
  return Math.round(Number(riyal) * 100);
}

export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
