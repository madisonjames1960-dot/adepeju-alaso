import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop admin | Adépẹ̀jú Aláṣọ", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!adminConfigured() || !(await isAdmin())) redirect("/admin/login/");
  return (
    <main id="main" className="bag">
      <div className="container">
        <AdminApp initial={await getCatalog()} />
      </div>
    </main>
  );
}
