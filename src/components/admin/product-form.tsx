"use client";

import { useActionState, useState } from "react";
import type { Product, Category } from "@/db/schema";
import { saveProductAction } from "@/app/admin/(panel)/actions";
import { SubmitButton, FormMessage } from "./form-state";
import { ProductImage } from "@/components/ui/product-image";
import { slugify } from "@/lib/format";

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [state, action] = useActionState(saveProductAction, null);
  const [images, setImages] = useState((product?.images ?? []).join("\n"));
  const [slug, setSlug] = useState(product?.slug ?? "");
  const r = (n?: number | null) => (n != null ? n / 100 : "");

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <div className="space-y-6">
        <section className="card space-y-4 p-6">
          <h2 className="font-bold">معلومات المنتج</h2>
          <div>
            <label className="label" htmlFor="name">اسم المنتج</label>
            <input id="name" name="name" className="input" defaultValue={product?.name} required onChange={(e) => !product && setSlug(slugify(e.target.value))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="slug">الرابط المختصر</label>
              <input id="slug" name="slug" className="input" value={slug} onChange={(e) => setSlug(e.target.value)} required />
            </div>
            <div>
              <label className="label" htmlFor="sku">رمز SKU</label>
              <input id="sku" name="sku" className="input" defaultValue={product?.sku} dir="ltr" required />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="description">الوصف</label>
            <textarea id="description" name="description" rows={5} className="input" defaultValue={product?.description} />
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-bold">الصور</h2>
          <div>
            <label className="label" htmlFor="images">روابط الصور (رابط في كل سطر)</label>
            <textarea id="images" name="images" rows={3} className="input font-mono text-xs" dir="ltr" value={images} onChange={(e) => setImages(e.target.value)} placeholder="https://..." />
          </div>
          <div className="flex flex-wrap gap-3">
            {images.split("\n").filter((s) => s.trim()).map((src, i) => (
              <div key={src + i} className="size-24 overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-zinc-200"><ProductImage src={src.trim()} alt={`صورة ${i + 1}`} /></div>
            ))}
          </div>
        </section>

        <section className="card grid gap-4 p-6 sm:grid-cols-3">
          <h2 className="font-bold sm:col-span-3">التسعير (ر.س — شامل الضريبة)</h2>
          <div>
            <label className="label" htmlFor="price">سعر البيع</label>
            <input id="price" name="price" type="number" step="0.01" min="0" className="input" defaultValue={r(product?.price)} required />
          </div>
          <div>
            <label className="label" htmlFor="compareAtPrice">السعر قبل الخصم</label>
            <input id="compareAtPrice" name="compareAtPrice" type="number" step="0.01" min="0" className="input" defaultValue={r(product?.compareAtPrice)} />
          </div>
          <div>
            <label className="label" htmlFor="costPrice">التكلفة</label>
            <input id="costPrice" name="costPrice" type="number" step="0.01" min="0" className="input" defaultValue={r(product?.costPrice)} />
            <p className="mt-1 text-xs text-zinc-500">لا تظهر للعملاء — لحساب الأرباح</p>
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="categoryId">التصنيف</label>
            <select id="categoryId" name="categoryId" className="input" defaultValue={product?.categoryId ?? ""}>
              <option value="">بدون تصنيف</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="stock">الكمية في المخزون</label>
            <input id="stock" name="stock" type="number" min="0" className="input" defaultValue={product?.stock ?? 0} required />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="size-4 accent-primary-700" /> ظاهر في المتجر
          </label>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" name="featured" defaultChecked={product?.featured} className="size-4 accent-primary-700" /> منتج مميز (يظهر في الرئيسية)
          </label>
        </section>
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full py-3">حفظ المنتج</SubmitButton>
      </aside>
    </form>
  );
}
