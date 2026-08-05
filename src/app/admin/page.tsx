import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getEntries } from "@/lib/entries";
import { AdminPanel } from "@/components/admin/admin-panel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const entries = await getEntries();
  return <AdminPanel entries={entries} />;
}
