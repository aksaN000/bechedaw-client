import { Suspense } from "react";
import { ListingsAdmin } from "@/components/admin/ListingsAdmin";

export default function AdminListingsPage() {
  return (
    <Suspense>
      <ListingsAdmin />
    </Suspense>
  );
}
