import { Suspense } from "react";
import { SellersAdmin } from "@/components/admin/SellersAdmin";

export default function AdminSellersPage() {
  return (
    <Suspense>
      <SellersAdmin />
    </Suspense>
  );
}
