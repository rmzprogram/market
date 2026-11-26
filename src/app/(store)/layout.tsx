import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { CartDrawer } from "@/components/store/cart-drawer";
import { getCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [cats, settings] = await Promise.all([getCategories(), getSettings()]);
  const nav = cats.map((c) => ({ name: c.name, slug: c.slug }));
  return (
    <>
      <Header categories={nav} announcement={settings.announcement} />
      <main>{children}</main>
      <Footer categories={nav} />
      <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
    </>
  );
}
