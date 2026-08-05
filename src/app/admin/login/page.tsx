import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "登录" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="mx-auto max-w-sm space-y-6 py-16">
      <div className="space-y-1.5 text-center">
        <h1 className="text-xl font-semibold tracking-tight">登录</h1>
        <p className="text-sm text-muted">输入管理密码以写日记。</p>
      </div>
      <LoginForm />
    </div>
  );
}
