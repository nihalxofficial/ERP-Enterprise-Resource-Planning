import { redirect } from "next/navigation";

// Profit details now live on the single Accounts overview page.
export default function AccountsProfitPage() {
  redirect("/accounts");
}
