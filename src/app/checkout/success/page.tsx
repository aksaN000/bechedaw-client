import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/checkout/PaymentResult";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentResult />
    </Suspense>
  );
}
