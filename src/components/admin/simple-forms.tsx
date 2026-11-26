"use client";

import { useActionState, useRef, useEffect } from "react";
import { createCouponAction, createCategoryAction, saveSettingsAction } from "@/app/admin/(panel)/actions";
import type { StoreSettings } from "@/lib/settings";
import { SubmitButton, FormMessage } from "./form-state";

function useResetOnOk(state: { ok?: string } | null) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

export function CouponForm() {
  const [state, action] = useActionState(createCouponAction, null);
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="card space-y-4 p-5">
      <h2 className="font-bold">كوبون جديد</h2>
      <div>
        <label className="label" htmlFor="code">الكود</label>
        <input id="code" name="code" className="input uppercase" dir="ltr" placeholder="SUMMER25" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="type">النوع</label>
          <select id="type" name="type" className="input">
            <option value="percent">نسبة ٪</option>
            <option value="fixed">مبلغ ثابت</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="value">القيمة</label>
          <input id="value" name="value" type="number" step="0.01" min="0" className="input" required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="minSubtotal">الحد الأدنى (ر.س)</label>
          <input id="minSubtotal" name="minSubtotal" type="number" min="0" defaultValue={0} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="maxUses">أقصى استخدام</label>
          <input id="maxUses" name="maxUses" type="number" min="1" className="input" placeholder="∞" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="expiresAt">تاريخ الانتهاء</label>
        <input id="expiresAt" name="expiresAt" type="date" className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">إنشاء الكوبون</SubmitButton>
    </form>
  );
}

export function CategoryForm() {
  const [state, action] = useActionState(createCategoryAction, null);
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="card space-y-4 p-5">
      <h2 className="font-bold">تصنيف جديد</h2>
      <div>
        <label className="label" htmlFor="cname">الاسم</label>
        <input id="cname" name="name" className="input" required />
      </div>
      <div>
        <label className="label" htmlFor="slug">الرابط المختصر (اختياري)</label>
        <input id="slug" name="slug" className="input" dir="ltr" />
      </div>
      <div>
        <label className="label" htmlFor="description">الوصف</label>
        <input id="description" name="description" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="image">رابط الصورة</label>
        <input id="image" name="image" className="input" dir="ltr" />
      </div>
      <div>
        <label className="label" htmlFor="sortOrder">الترتيب</label>
        <input id="sortOrder" name="sortOrder" type="number" defaultValue={0} className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">إضافة</SubmitButton>
    </form>
  );
}

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [state, action] = useActionState(saveSettingsAction, null);
  return (
    <form action={action} className="max-w-2xl space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="font-bold">الضريبة والشحن</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="vatRate">ضريبة القيمة المضافة ٪</label>
            <input id="vatRate" name="vatRate" type="number" step="0.01" defaultValue={settings.vatRate} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="shippingFee">رسوم الشحن (ر.س)</label>
            <input id="shippingFee" name="shippingFee" type="number" step="0.01" defaultValue={settings.shippingFee / 100} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="freeShippingThreshold">شحن مجاني فوق (ر.س)</label>
            <input id="freeShippingThreshold" name="freeShippingThreshold" type="number" step="0.01" defaultValue={settings.freeShippingThreshold / 100} className="input" />
            <p className="mt-1 text-xs text-zinc-500">0 لتعطيل الشحن المجاني</p>
          </div>
        </div>
      </section>
      <section className="card space-y-4 p-6">
        <h2 className="font-bold">المتجر</h2>
        <div>
          <label className="label" htmlFor="announcement">شريط الإعلان أعلى المتجر</label>
          <input id="announcement" name="announcement" defaultValue={settings.announcement} className="input" />
        </div>
        <div className="max-w-xs">
          <label className="label" htmlFor="lowStockThreshold">تنبيه المخزون المنخفض عند</label>
          <input id="lowStockThreshold" name="lowStockThreshold" type="number" min="0" defaultValue={settings.lowStockThreshold} className="input" />
        </div>
      </section>
      <FormMessage state={state} />
      <SubmitButton>حفظ الإعدادات</SubmitButton>
    </form>
  );
}
