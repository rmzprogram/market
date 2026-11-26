/**
 * تعبئة قاعدة البيانات بمنتجات وطلبات وهمية لأغراض العرض.
 * التشغيل: npm run db:seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import * as s from "../src/db/schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL غير مضبوط");
const pool = url.includes("neon.tech") ? null : new Pool({ connectionString: url });
const db = pool ? drizzlePg(pool, { schema: s }) : drizzleNeon(neon(url), { schema: s });

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
const SAR = (n: number) => Math.round(n * 100);

const categoryData = [
  { name: "العطور", slug: "perfumes", description: "عطور شرقية وغربية ودهن عود فاخر", image: img("1541643600914-78b084683601"), sortOrder: 1 },
  { name: "الإلكترونيات", slug: "electronics", description: "سماعات وأجهزة ذكية وملحقات", image: img("1505740420928-5e560c06d30e"), sortOrder: 2 },
  { name: "القهوة المختصة", slug: "coffee", description: "محاصيل مختصة وأدوات تحضير", image: img("1559056199-641a0ac8b55e"), sortOrder: 3 },
  { name: "الساعات والإكسسوارات", slug: "accessories", description: "ساعات ونظارات ومحافظ جلدية", image: img("1523275335684-37898b6baf30"), sortOrder: 4 },
  { name: "المنزل والعناية", slug: "home", description: "منتجات العناية ومستلزمات المنزل", image: img("1556228578-8c89e6adf883"), sortOrder: 5 },
];

type P = Omit<typeof s.products.$inferInsert, "categoryId"> & { cat: string };

const productData: P[] = [
  // العطور
  { cat: "perfumes", name: "عطر ليالي العود 100 مل", slug: "layali-oud-100ml", sku: "PF-001", price: SAR(389), compareAtPrice: SAR(450), costPrice: SAR(160), stock: 42, featured: true, rating: 48, reviewsCount: 214, soldCount: 690,
    description: "مزيج شرقي فاخر يجمع العود الكمبودي مع الورد الطائفي ولمسة من العنبر. ثبات يدوم أكثر من 12 ساعة، مناسب للمناسبات والسهرات.",
    images: [img("1541643600914-78b084683601"), img("1594035910387-fea47794261f")] },
  { cat: "perfumes", name: "دهن عود كمبودي 3 تولة", slug: "cambodian-oud-oil", sku: "PF-002", price: SAR(950), costPrice: SAR(520), stock: 8, featured: true, rating: 49, reviewsCount: 87, soldCount: 140,
    description: "دهن عود كمبودي معتّق بتركيز عالٍ، رائحة خشبية عميقة بنفحات حلوة. يُقدّم في علبة خشبية فاخرة مناسبة للإهداء.",
    images: [img("1594035910387-fea47794261f")] },
  { cat: "perfumes", name: "عطر نسيم الصباح 75 مل", slug: "naseem-alsabah", sku: "PF-003", price: SAR(245), compareAtPrice: SAR(290), costPrice: SAR(90), stock: 65, rating: 45, reviewsCount: 132, soldCount: 410,
    description: "عطر منعش بنفحات الحمضيات والياسمين والمسك الأبيض، مثالي للاستخدام اليومي في العمل.",
    images: [img("1592945403244-b3fbafd7f539")] },
  { cat: "perfumes", name: "مجموعة بخور وعود معطّر", slug: "bakhoor-set", sku: "PF-004", price: SAR(179), costPrice: SAR(70), stock: 30, rating: 46, reviewsCount: 76, soldCount: 260,
    description: "مجموعة تضم 4 أنواع من البخور المعطّر وقطع العود مع مبخرة كهربائية صغيرة.",
    images: [img("1523293182086-7651a899d37f")] },
  { cat: "perfumes", name: "مسك الطهارة الأبيض 50 مل", slug: "white-musk", sku: "PF-005", price: SAR(89), costPrice: SAR(25), stock: 120, rating: 47, reviewsCount: 301, soldCount: 980,
    description: "مسك أبيض نقي بملمس كريمي ناعم، يناسب جميع الأوقات ويُستخدم للجسم والملابس.",
    images: [img("1615634260167-c8cdede054de")] },

  // الإلكترونيات
  { cat: "electronics", name: "سماعة رأس لاسلكية بعزل ضوضاء", slug: "anc-headphones", sku: "EL-001", price: SAR(699), compareAtPrice: SAR(899), costPrice: SAR(380), stock: 25, featured: true, rating: 46, reviewsCount: 189, soldCount: 520,
    description: "عزل ضوضاء نشط، بطارية تدوم 40 ساعة، شحن سريع USB-C، واتصال بجهازين في نفس الوقت.",
    images: [img("1505740420928-5e560c06d30e"), img("1583394838336-acd977736f90")] },
  { cat: "electronics", name: "ساعة ذكية رياضية", slug: "smart-watch-sport", sku: "EL-002", price: SAR(549), costPrice: SAR(260), stock: 18, featured: true, rating: 44, reviewsCount: 96, soldCount: 300,
    description: "تتبع النبض والأكسجين والنوم، GPS مدمج، مقاومة للماء حتى 50 متر، شاشة AMOLED.",
    images: [img("1579586337278-3befd40fd17a")] },
  { cat: "electronics", name: "سماعة بلوتوث محمولة", slug: "portable-speaker", sku: "EL-003", price: SAR(299), compareAtPrice: SAR(349), costPrice: SAR(130), stock: 40, rating: 45, reviewsCount: 143, soldCount: 460,
    description: "صوت محيطي 360 درجة، مقاومة للماء IPX7، بطارية 20 ساعة، مثالية للرحلات والبر.",
    images: [img("1608043152269-423dbba4e7e1")] },
  { cat: "electronics", name: "لوحة مفاتيح ميكانيكية عربي/إنجليزي", slug: "mechanical-keyboard", sku: "EL-004", price: SAR(379), costPrice: SAR(170), stock: 22, rating: 47, reviewsCount: 64, soldCount: 180,
    description: "مفاتيح قابلة للتبديل، إضاءة RGB، حروف عربية محفورة بالليزر، اتصال سلكي ولاسلكي.",
    images: [img("1587829741301-dc798b83add3")] },
  { cat: "electronics", name: "كاميرا فورية كلاسيكية", slug: "instant-camera", sku: "EL-005", price: SAR(449), costPrice: SAR(240), stock: 4, rating: 43, reviewsCount: 38, soldCount: 95,
    description: "اطبع صورك فورًا بتصميم كلاسيكي أنيق، تشمل 10 أوراق تصوير مجانية.",
    images: [img("1526170375885-4d8ecf77b99f")] },

  // القهوة
  { cat: "coffee", name: "قهوة إثيوبية يرقاتشيفي 250 جم", slug: "ethiopia-yirgacheffe", sku: "CF-001", price: SAR(75), costPrice: SAR(30), stock: 80, featured: true, rating: 49, reviewsCount: 412, soldCount: 1850,
    description: "محمصة تحميصًا فاتحًا، نكهات الياسمين والليمون والتوت. مثالية للتقطير V60 والكيمكس.",
    images: [img("1559056199-641a0ac8b55e")] },
  { cat: "coffee", name: "قهوة كولومبية هويلا 250 جم", slug: "colombia-huila", sku: "CF-002", price: SAR(69), costPrice: SAR(27), stock: 95, rating: 47, reviewsCount: 233, soldCount: 1200,
    description: "تحميص متوسط بنكهات الشوكولاتة والكراميل والتفاح الأحمر. مناسبة للإسبريسو.",
    images: [img("1447933601403-0c6688de566e")] },
  { cat: "coffee", name: "طقم تقطير V60 متكامل", slug: "v60-kit", sku: "CF-003", price: SAR(219), compareAtPrice: SAR(260), costPrice: SAR(95), stock: 26, rating: 48, reviewsCount: 118, soldCount: 390,
    description: "يشمل قمع V60 سيراميك، سيرفر زجاجي، 100 فلتر، ميزان رقمي بمؤقت، وغلاية بفوهة رفيعة.",
    images: [img("1495474472287-4d71bcdd2085")] },
  { cat: "coffee", name: "مطحنة قهوة يدوية", slug: "hand-grinder", sku: "CF-004", price: SAR(189), costPrice: SAR(80), stock: 3, rating: 46, reviewsCount: 71, soldCount: 210,
    description: "شفرات مخروطية من الفولاذ المقاوم للصدأ، 40 درجة طحن قابلة للضبط.",
    images: [img("1509042239860-f550ce710b93")] },
  { cat: "coffee", name: "قهوة سعودية خولاني بالهيل 500 جم", slug: "saudi-khawlani", sku: "CF-005", price: SAR(95), costPrice: SAR(40), stock: 70, rating: 48, reviewsCount: 356, soldCount: 1430,
    description: "بن خولاني جازاني فاخر محمّص تحميصًا أشقر ممزوج بالهيل والزعفران، جاهز للدلة.",
    images: [img("1514228742587-6b1558fcca3d")] },

  // الإكسسوارات
  { cat: "accessories", name: "ساعة كلاسيكية بسوار جلدي", slug: "classic-leather-watch", sku: "AC-001", price: SAR(820), compareAtPrice: SAR(990), costPrice: SAR(380), stock: 14, featured: true, rating: 47, reviewsCount: 58, soldCount: 160,
    description: "حركة يابانية دقيقة، زجاج سافير مقاوم للخدش، سوار جلد طبيعي إيطالي.",
    images: [img("1523275335684-37898b6baf30"), img("1524592094714-0f0654e20314")] },
  { cat: "accessories", name: "نظارة شمسية مستقطبة", slug: "polarized-sunglasses", sku: "AC-002", price: SAR(320), costPrice: SAR(110), stock: 33, rating: 45, reviewsCount: 90, soldCount: 280,
    description: "عدسات مستقطبة بحماية UV400 كاملة، إطار خفيف من الأسيتات.",
    images: [img("1572635196237-14b3f281503f")] },
  { cat: "accessories", name: "محفظة جلدية رفيعة", slug: "slim-wallet", sku: "AC-003", price: SAR(149), costPrice: SAR(45), stock: 55, rating: 46, reviewsCount: 120, soldCount: 510,
    description: "جلد طبيعي، حماية RFID، تتسع لـ 8 بطاقات مع جيب للنقود.",
    images: [img("1627123424574-724758594e93")] },
  { cat: "accessories", name: "حقيبة ظهر للابتوب", slug: "laptop-backpack", sku: "AC-004", price: SAR(259), compareAtPrice: SAR(299), costPrice: SAR(100), stock: 0, rating: 44, reviewsCount: 47, soldCount: 150,
    description: "مقاومة للماء، جيب مبطن للابتوب حتى 16 بوصة، منفذ USB للشحن.",
    images: [img("1553062407-98eeb64c6a62")] },

  // المنزل
  { cat: "home", name: "مجموعة العناية بالبشرة اليومية", slug: "skincare-set", sku: "HM-001", price: SAR(285), compareAtPrice: SAR(340), costPrice: SAR(110), stock: 28, featured: true, rating: 47, reviewsCount: 167, soldCount: 430,
    description: "غسول لطيف، سيروم فيتامين C، مرطب بحمض الهيالورونيك، وواقي شمس SPF50.",
    images: [img("1556228578-8c89e6adf883")] },
  { cat: "home", name: "شمعة معطّرة بالعود والفانيليا", slug: "oud-candle", sku: "HM-002", price: SAR(115), costPrice: SAR(35), stock: 48, rating: 48, reviewsCount: 88, soldCount: 300,
    description: "شمع صويا طبيعي، مدة احتراق 45 ساعة، في وعاء زجاجي قابل لإعادة الاستخدام.",
    images: [img("1602874801007-bd458bb1b8b6")] },
  { cat: "home", name: "سيروم الشعر بزيت الأرغان", slug: "argan-serum", sku: "HM-003", price: SAR(79), costPrice: SAR(22), stock: 90, rating: 45, reviewsCount: 205, soldCount: 720,
    description: "يغذي الشعر ويمنحه لمعانًا دون دهون، مناسب لجميع أنواع الشعر.",
    images: [img("1571781926291-c477ebfd024b")] },
  { cat: "home", name: "طقم فناجين قهوة عربية", slug: "arabic-cups-set", sku: "HM-004", price: SAR(139), costPrice: SAR(50), stock: 37, rating: 46, reviewsCount: 64, soldCount: 240,
    description: "12 فنجان بورسلين مزخرف بماء الذهب مع صينية تقديم.",
    images: [img("1514228742587-6b1558fcca3d")] },
  { cat: "home", name: "نبتة داخلية مع أصيص سيراميك", slug: "indoor-plant", sku: "HM-005", price: SAR(99), costPrice: SAR(35), stock: 20, rating: 44, reviewsCount: 41, soldCount: 130,
    description: "نبتة سهلة العناية تضيف لمسة حيوية للمكتب أو المنزل، تصلك في أصيص سيراميك أنيق.",
    images: [img("1485955900006-10f4d324d411")] },
];

const names = ["محمد العتيبي", "سارة القحطاني", "عبدالله الشهري", "نورة الدوسري", "فيصل الغامدي", "ريم الحربي", "خالد الزهراني", "لمى المطيري", "تركي السبيعي", "هند العنزي", "سلطان البقمي", "جود الشمري", "ماجد الرشيد", "أروى السالم"];
const cities = ["الرياض", "جدة", "الدمام", "مكة المكرمة", "المدينة المنورة", "الخبر", "بريدة", "أبها"];
const methods = ["مدى", "Visa", "Mastercard", "Apple Pay"];

function rand<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log("⏳ تفريغ الجداول...");
  await db.execute(sql`truncate table order_items, orders, products, categories, coupons, settings restart identity cascade`);

  console.log("⏳ إضافة التصنيفات والمنتجات...");
  const cats = await db.insert(s.categories).values(categoryData).returning();
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  const prods = await db
    .insert(s.products)
    .values(productData.map(({ cat, ...p }) => ({ ...p, categoryId: catId[cat] })))
    .returning();

  await db.insert(s.coupons).values([
    { code: "RUKN10", type: "percent", value: 10 },
    { code: "WELCOME50", type: "fixed", value: SAR(50), minSubtotal: SAR(200) },
    { code: "VIP20", type: "percent", value: 20, minSubtotal: SAR(500), maxUses: 100, usedCount: 12 },
  ]);

  await db.insert(s.settings).values({
    key: "store",
    value: {
      vatRate: 15,
      shippingFee: SAR(25),
      freeShippingThreshold: SAR(300),
      announcement: "شحن مجاني للطلبات فوق 300 ر.س 🚚 | استخدم كود RUKN10 لخصم 10٪",
      lowStockThreshold: 5,
    },
  });

  console.log("⏳ إنشاء طلبات تجريبية...");
  const statuses: s.OrderStatus[] = ["delivered", "delivered", "delivered", "shipped", "processing", "paid", "paid", "cancelled", "pending"];
  for (let i = 0; i < 64; i++) {
    const daysAgo = Math.floor(Math.pow(Math.random(), 1.4) * 30);
    const createdAt = new Date(Date.now() - daysAgo * 86400000 - Math.random() * 86400000);
    const status = daysAgo < 2 ? rand<s.OrderStatus>(["paid", "processing", "pending"]) : rand(statuses);
    const count = 1 + Math.floor(Math.random() * 3);
    const lines = Array.from({ length: count }, () => ({ p: rand(prods), q: 1 + Math.floor(Math.random() * 2) }));
    const subtotal = lines.reduce((a, l) => a + l.p.price * l.q, 0);
    const shipping = subtotal >= SAR(300) ? 0 : SAR(25);
    const total = subtotal + shipping;
    const name = rand(names);
    const [order] = await db
      .insert(s.orders)
      .values({
        status,
        customerName: name,
        customerEmail: `customer${(i % 30) + 1}@example.com`,
        customerPhone: `05${String(10000000 + ((i % 30) * 7919) % 89999999).padStart(8, "0")}`,
        shippingAddress: { city: rand(cities), district: "حي النرجس", street: "شارع الأمير سلطان، مبنى 12" },
        subtotal,
        shipping,
        vat: Math.round((total * 15) / 115),
        total,
        paymentId: status === "pending" ? null : `demo_${i}`,
        paymentMethod: status === "pending" ? null : rand(methods),
        paidAt: status === "pending" ? null : createdAt,
        trackingNumber: status === "shipped" || status === "delivered" ? `SMSA${700000 + i * 37}` : null,
        createdAt,
        updatedAt: createdAt,
      })
      .returning();
    await db.insert(s.orderItems).values(
      lines.map((l) => ({ orderId: order.id, productId: l.p.id, name: l.p.name, sku: l.p.sku, image: l.p.images[0], price: l.p.price, quantity: l.q })),
    );
  }

  console.log(`✅ تم: ${cats.length} تصنيفات، ${prods.length} منتج، 3 كوبونات، 64 طلب.`);
  await pool?.end();
}

main().catch(async (e) => {
  console.error(e);
  await pool?.end();
  process.exit(1);
});
