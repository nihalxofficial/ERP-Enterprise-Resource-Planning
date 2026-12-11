import { redirect } from "next/navigation";

// Manual return restock was removed: the barcode scan page is now the single
// place for return receiving + restock (auto). Old manual links redirect there.
export default function ProductReturnsPage() {
  redirect("/courier/scan");
}
