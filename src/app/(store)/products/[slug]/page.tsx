import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Truck, ShieldCheck, RotateCcw, Check, AlertTriangle } from "lucide-react";
import { getProductBySlug, getRelated } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { Gallery } from "@/components/store/gallery";
import { Price } from "@/components/ui/price";
import { Stars } from "@/components/ui/stars";
import { ProductPurchase } from "@/components/store/add-to-cart";
import { ProductCard } from "@/components/store/product-card";
import { PaymentBadges } from "@/components/store/payment-badges";
import { formatPrice, formatNumber } from "@/lib/format";
import { storeConfig } from "@/lib/config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const row = await getProductBySlug(decodeURIComponent(slug));
  if (!row) return { title: "المنتج غير موجود" };
  return {
    title: row.product.name,
    description: row.product.description.slice(0, 160),
    openGraph: { images: row.product.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const row = await getProductBySlug(decodeURIComponent(slug));
  if (!row) notFound();
  const { product, category } = row;
  const [related, settings] = await Promise.all([getRelated(product.id, product.categoryId), getSettings()]);
  const out = product.stock <= 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    image: product.images,
    description: product.description,
    brand: { "@type": "Brand", name: storeConfig.name },
    aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating / 10, reviewCount: product.reviewsCount },
    offers: {
      "@type": "Offer",
      priceCurrency: "SAR",
      price: (product.price / 100).toFixed(2),
      availability: out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };

  return (
    <div className="container-page py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="mb-6 text-sm text-zinc-500" aria-label="مسار التنقل">
        <Link href="/" className="hover:text-ink">الرئيسية</Link> <span className="mx-1">/</span>
        {category && (
          <>
            <Link href={`/products?category=${category.slug}`} className="hover:text-ink">{category.name}</Link>
            <span className="mx-1">/</span>
          </>
        )}
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery images={product.images} alt={product.name} />

        <div className="space-y-6">
          <div className="space-y-3">
            {category && <span className="text-sm font-semibold text-primary-600">{category.name}</span>}
            <h1 className="text-3xl leading-snug font-bold">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-4">
              <Stars rating={product.rating} count={product.reviewsCount} size="md" />
              <span className="text-sm text-zinc-500">· بيع منه {formatNumber(product.soldCount)}+ قطعة</span>
            </div>
          </div>

          <div className="space-y-1">
            <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
            <p className="text-xs text-zinc-500">السعر شامل ضريبة القيمة المضافة {settings.vatRate}٪</p>
          </div>

          <div className="text-sm">
            {out ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-rose-600"><AlertTriangle className="size-4" /> نفدت الكمية</span>
            ) : product.stock <= settings.lowStockThreshold ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-600"><AlertTriangle className="size-4" /> سارع! بقي {product.stock} قطع فقط</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600"><Check className="size-4" /> متوفر في المخزون</span>
            )}
          </div>

          <ProductPurchase
            item={{
              productId: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images[0] ?? null,
              stock: product.stock,
            }}
          />

          <div className="card divide-y divide-zinc-100">
            <Perk icon={Truck} title={settings.freeShippingThreshold > 0 ? `شحن مجاني للطلبات فوق ${formatPrice(settings.freeShippingThreshold)}` : "شحن سريع"} text="التوصيل خلال 2-5 أيام عمل لجميع مدن المملكة" />
            <Perk icon={RotateCcw} title="استرجاع خلال 14 يوم" text="إذا لم يعجبك المنتج نعيد لك المبلغ كاملًا" />
            <Perk icon={ShieldCheck} title="دفع آمن" text={<PaymentBadges className="mt-2" />} />
          </div>

          <div>
            <h2 className="mb-2 text-lg font-bold">وصف المنتج</h2>
            <p className="leading-8 whitespace-pre-line text-zinc-600">{product.description}</p>
            <p className="mt-3 text-xs text-zinc-400">رمز المنتج: <span dir="ltr">{product.sku}</span></p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-bold">قد يعجبك أيضًا</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} categoryName={category?.name} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Perk({ icon: Icon, title, text }: { icon: typeof Truck; title: string; text: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-primary-600" />
      <div className="text-sm">
        <p className="font-semibold">{title}</p>
        <div className="mt-0.5 text-zinc-500">{text}</div>
      </div>
    </div>
  );
}
