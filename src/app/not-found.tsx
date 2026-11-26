import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-7xl font-bold text-primary-200">404</p>
      <h1 className="text-2xl font-bold">الصفحة غير موجودة</h1>
      <p className="text-zinc-500">ربما تم نقل الصفحة أو حذفها.</p>
      <Link href="/" className="btn-primary">العودة للرئيسية</Link>
    </div>
  );
}
