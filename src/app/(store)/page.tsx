import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, RotateCcw, Headphones, Sparkles } from "lucide-react";
import { getCategories, listProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/store/product-card";
import { ProductImage } from "@/components/ui/product-image";
import { PaymentBadges } from "@/components/store/payment-badges";
import { storeConfig } from "@/lib/config";

const perks = [
  { icon: Truck, title: "شحن سريع", text: "توصيل خلال 2-5 أيام لجميع مناطق المملكة" },
  { icon: ShieldCheck, title: "دفع آمن 100٪", text: "مدى، فيزا، ماستركارد وأبل باي عبر ميسر" },
  { icon: RotateCcw, title: "استرجاع سهل", text: "إمكانية الاستبدال والاسترجاع خلال 14 يومًا" },
  { icon: Headphones, title: "دعم متواصل", text: "فريق خدمة عملاء جاهز لمساعدتك يوميًا" },
];

export default async function HomePage() {
  const [cats, featured, bestsellers, deals] = await Promise.all([
    getCategories(),
    listProducts({ sort: "featured", limit: 8 }),
    listProducts({ sort: "bestselling", limit: 4 }),
    listProducts({ sort: "discount", limit: 4 }),
  ]);
  const hero = featured.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary-900">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <div className="absolute -top-40 -start-40 size-[32rem] rounded-full bg-primary-500/30 blur-3xl" />
        <div className="absolute -bottom-40 end-0 size-[28rem] rounded-full bg-accent-400/20 blur-3xl" />
        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="space-y-7 text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-accent-200">
              <Sparkles className="size-4" /> عروض الموسم — خصومات حتى 25٪
            </span>
            <h1 className="text-4xl leading-[1.25] font-bold sm:text-5xl lg:text-6xl lg:leading-[1.2]">
              {storeConfig.tagline}
              <span className="mt-2 block text-accent-300">تصلك لباب بيتك</span>
            </h1>
            <p className="max-w-lg text-lg leading-8 text-primary-100/80">
              عطور فاخرة، قهوة مختصة، إلكترونيات وإكسسوارات مختارة بعناية — مع شحن سريع ودفع آمن بمدى وأبل باي.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="btn-accent px-7 py-3.5 text-base">
                تسوّق الآن <ArrowLeft className="size-5" />
              </Link>
              <Link href="/products?sort=discount" className="btn border border-white/20 px-7 py-3.5 text-base text-white hover:bg-white/10">
                شاهد العروض
              </Link>
            </div>
            <div className="flex items-center gap-6 pt-2 text-sm text-primary-100/70">
              <div><b className="block text-2xl text-white">+12K</b>عميل سعيد</div>
              <div className="h-10 w-px bg-white/15" />
              <div><b className="block text-2xl text-white">4.8★</b>متوسط التقييم</div>
              <div className="h-10 w-px bg-white/15" />
              <div><b className="block text-2xl text-white">24h</b>تجهيز الطلب</div>
            </div>
          </div>
          <div className="relative hidden h-[30rem] lg:block">
            {hero.map(({ product }, i) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className={[
                  "absolute overflow-hidden rounded-3xl border-4 border-white/10 shadow-2xl transition hover:z-10 hover:scale-[1.02]",
                  i === 0 && "start-8 top-0 h-80 w-64 rotate-[-4deg]",
                  i === 1 && "end-4 top-12 h-72 w-60 rotate-[5deg]",
                  i === 2 && "bottom-0 start-1/3 h-60 w-56 rotate-[-1deg]",
                ].filter(Boolean).join(" ")}
              >
                <ProductImage src={product.images[0]} alt={product.name} priority />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-sm font-semibold text-white">
                  {product.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="container-page -mt-8 relative z-10">
        <div className="card grid gap-px overflow-hidden bg-zinc-100 shadow-lg shadow-primary-900/5 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map((p) => (
            <div key={p.title} className="flex items-start gap-4 bg-white p-5">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
                <p.icon className="size-5.5" />
              </div>
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-500">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page mt-20">
        <SectionHead title="تسوّق حسب التصنيف" href="/products" />
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-5">
          {cats.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="group relative aspect-[4/5] w-44 shrink-0 snap-start overflow-hidden rounded-(--radius-card) sm:w-auto">
              <ProductImage src={c.image} alt={c.name} className="transition duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-950/90 via-primary-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className="text-lg font-bold">{c.name}</h3>
                <p className="mt-1 line-clamp-1 text-xs text-white/70">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="container-page mt-20">
        <SectionHead title="منتجات مختارة" subtitle="الأكثر طلبًا هذا الأسبوع" href="/products" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map(({ product, categoryName }) => (
            <ProductCard key={product.id} product={product} categoryName={categoryName} />
          ))}
        </div>
      </section>

      {/* Promo banner */}
      <section className="container-page mt-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-accent-300 via-accent-200 to-accent-100 p-8 sm:p-12">
          <div className="absolute -start-16 -top-16 size-64 rounded-full bg-white/30 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold text-accent-600">لعملائنا الجدد</p>
              <h2 className="mt-2 text-3xl font-bold text-primary-950">خصم 50 ريال على أول طلب</h2>
              <p className="mt-2 text-primary-900/70">
                استخدم الكود <b className="rounded-md bg-white/70 px-2 py-0.5 font-mono text-primary-900" dir="ltr">WELCOME50</b> للطلبات فوق 200 ر.س
              </p>
            </div>
            <Link href="/products" className="btn-primary px-7 py-3.5 text-base">
              ابدأ التسوق <ArrowLeft className="size-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Deals + Bestsellers */}
      {deals.length > 0 && (
        <section className="container-page mt-20">
          <SectionHead title="عروض لا تفوّت 🔥" href="/products?sort=discount" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {deals.map(({ product, categoryName }) => (
              <ProductCard key={product.id} product={product} categoryName={categoryName} />
            ))}
          </div>
        </section>
      )}

      <section className="container-page mt-20">
        <SectionHead title="الأكثر مبيعًا" href="/products?sort=bestselling" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {bestsellers.map(({ product, categoryName }) => (
            <ProductCard key={product.id} product={product} categoryName={categoryName} />
          ))}
        </div>
      </section>

      <section className="container-page mt-20">
        <div className="card flex flex-col items-center gap-4 p-8 text-center">
          <ShieldCheck className="size-10 text-primary-600" strokeWidth={1.5} />
          <h2 className="text-xl font-bold">مدفوعاتك محمية بالكامل</h2>
          <p className="max-w-xl text-sm leading-7 text-zinc-500">
            نستخدم بوابة ميسر المرخصة من البنك المركزي السعودي، وبيانات بطاقتك لا تمر عبر خوادمنا إطلاقًا.
          </p>
          <PaymentBadges className="justify-center" />
        </div>
      </section>
    </>
  );
}

function SectionHead({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-zinc-500">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-700 hover:text-primary-800">
          عرض الكل <ArrowLeft className="size-4" />
        </Link>
      )}
    </div>
  );
}
