import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { saudiCities } from "@/lib/config";
import { Steps } from "@/components/store/steps";

export const metadata: Metadata = { title: "إتمام الطلب" };

export default function CheckoutPage() {
  return (
    <div className="container-page py-10">
      <Steps current={1} />
      <CheckoutForm cities={[...saudiCities]} />
    </div>
  );
}

