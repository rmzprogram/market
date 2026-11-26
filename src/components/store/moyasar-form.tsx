"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

declare global {
  interface Window {
    Moyasar?: { init: (config: Record<string, unknown>) => void };
  }
}

type Props = {
  orderId: string;
  amount: number; // هللة
  description: string;
  storeName: string;
};

const VERSION = process.env.NEXT_PUBLIC_MOYASAR_FORM_VERSION || "1.14.0";
const CDN = `https://cdn.moyasar.com/mpf/${VERSION}`;

/**
 * نموذج الدفع الرسمي من ميسر (Moyasar Payment Form).
 * بيانات البطاقة تُرسل مباشرة من المتصفح إلى ميسر ولا تمر بخادمنا (PCI-DSS).
 */
export function MoyasarForm({ orderId, amount, description, storeName }: Props) {
  const [loaded, setLoaded] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!loaded || initialized.current || !window.Moyasar) return;
    initialized.current = true;
    const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const methods = ["creditcard"];
    if (process.env.NEXT_PUBLIC_MOYASAR_APPLE_PAY === "true") methods.push("applepay");

    window.Moyasar.init({
      element: ".mysr-form",
      amount,
      currency: "SAR",
      description,
      language: "ar",
      publishable_api_key: process.env.NEXT_PUBLIC_MOYASAR_PUBLISHABLE_KEY,
      callback_url: `${site}/api/payments/callback`,
      methods,
      supported_networks: ["mada", "visa", "mastercard"],
      metadata: { order_id: orderId },
      apple_pay: {
        country: "SA",
        label: storeName,
        validate_merchant_url: "https://api.moyasar.com/v1/applepay/initiate",
      },
      // يُستدعى قبل تحويل العميل لصفحة 3D Secure: نحفظ رقم العملية لربطها بالطلب
      on_completed: async (payment: { id: string }) => {
        await fetch(`/api/orders/${orderId}/payment`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentId: payment.id }),
        }).catch(() => {});
      },
    });
  }, [loaded, amount, description, orderId, storeName]);

  return (
    <>
      <link rel="stylesheet" href={`${CDN}/moyasar.css`} />
      <Script src={`${CDN}/moyasar.js`} strategy="afterInteractive" onReady={() => setLoaded(true)} />
      {!loaded && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
          <Loader2 className="size-5 animate-spin" /> جارٍ تحميل نموذج الدفع الآمن...
        </div>
      )}
      <div className="mysr-form" dir="ltr" />
    </>
  );
}
