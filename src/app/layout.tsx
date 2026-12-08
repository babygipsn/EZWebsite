import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "EZWebsite — AI-built, human-perfected websites on demand",
  description:
    "Tell us what you need. We generate your website with AI, perfect it by hand, and you only pay if you love it. Optional managed hosting included.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-6">
            <Link href="/" className="font-extrabold text-xl text-brand-700">
              EZ<span className="text-slate-900">Website</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-5 text-sm font-medium text-slate-600">
              <Link href="/#how" className="hover:text-brand-700">How it works</Link>
              <Link href="/#pricing" className="hover:text-brand-700">Pricing</Link>
              {user && <Link href="/portal" className="hover:text-brand-700">My projects</Link>}
              {user?.role === "ADMIN" && (
                <Link href="/admin" className="hover:text-brand-700">Admin</Link>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-3 text-sm">
              {user ? (
                <>
                  <span className="text-slate-500 hidden sm:inline">{user.name}</span>
                  <form action={logout}>
                    <button className="text-slate-600 hover:text-brand-700">Log out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-slate-600 hover:text-brand-700">Log in</Link>
                  <Link
                    href="/request"
                    className="rounded-full bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700"
                  >
                    Start a website
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500 flex flex-wrap gap-4 justify-between">
            <span>© {new Date().getFullYear()} EZWebsite</span>
            <span className="flex gap-4">
              <Link href="/legal/terms" className="hover:text-brand-700">Terms</Link>
              <Link href="/legal/privacy" className="hover:text-brand-700">Privacy</Link>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
