import { redirect } from "next/navigation";

// Revenue details now live on the single Accounts overview page.
export default function AccountsRevenuePage() {
  redirect("/accounts");
}
