import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/portal");
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Log in</h1>
      <p className="mt-2 text-slate-600 text-sm">Welcome back. Access your projects and chats.</p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <LoginForm />
      </div>
      <p className="mt-4 text-sm text-slate-600">
        New here?{" "}
        <Link href="/request" className="text-brand-600 font-medium">
          Start a website
        </Link>{" "}
        — we&apos;ll create your account.
      </p>
    </div>
  );
}
