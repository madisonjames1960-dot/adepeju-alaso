import type { Metadata } from "next";
import { adminConfigured } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Log in | Adépẹ̀jú Aláṣọ", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main id="main" className="bag">
      <div className="container admin-login">
        <h1>Shop admin</h1>
        {adminConfigured() ? <LoginForm /> : <p>The admin password has not been set up yet. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET in Vercel, then redeploy.</p>}
      </div>
    </main>
  );
}
