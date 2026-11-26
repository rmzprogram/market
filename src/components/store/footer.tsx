import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { storeConfig } from "@/lib/config";
import { Logo } from "./logo";
import { PaymentBadges } from "./payment-badges";

export function Footer({ categories }: { categories: { name: string; slug: string }[] }) {
  return (
    <footer className="mt-24 bg-primary-950 text-primary-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="text-sm leading-7 text-primary-200/80">{storeConfig.description}</p>
        </div>
        <div>
          <h3 className="mb-4 font-semibold text-white">التصنيفات</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="text-primary-200/80 hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-semibold text-white">خدمة العملاء</h3>
          <ul className="space-y-2.5 text-sm text-primary-200/80">
            <li><Link href="/track" className="hover:text-white">تتبع الطلب</Link></li>
            <li><Link href="/cart" className="hover:text-white">سلة المشتريات</Link></li>
            <li><span>سياسة الاستبدال والاسترجاع (14 يوم)</span></li>
            <li><span>الشحن خلال 2-5 أيام عمل</span></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-semibold text-white">تواصل معنا</h3>
          <ul className="space-y-3 text-sm text-primary-200/80">
            <li className="flex items-center gap-2"><Phone className="size-4" /> <span dir="ltr">{storeConfig.phone}</span></li>
            <li className="flex items-center gap-2"><Mail className="size-4" /> {storeConfig.email}</li>
            <li className="flex items-center gap-2"><MapPin className="size-4" /> {storeConfig.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-4 py-6 text-xs text-primary-200/70 md:flex-row">
          <div className="space-y-1 text-center md:text-start">
            <p>© {new Date().getFullYear()} {storeConfig.name}. جميع الحقوق محفوظة.</p>
            <p>
              الرقم الضريبي: <span dir="ltr">{storeConfig.vatNumber}</span> · السجل التجاري: <span dir="ltr">{storeConfig.crNumber}</span>
            </p>
          </div>
          <PaymentBadges />
        </div>
      </div>
    </footer>
  );
}
