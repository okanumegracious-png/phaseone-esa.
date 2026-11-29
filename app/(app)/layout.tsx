import Link from "next/link";
import { requireSession } from "@/lib/session";
import { signOut } from "@/auth";
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return <div className="min-h-screen">
    <header className="no-print border-b bg-white">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/sites" className="font-semibold">PhaseOne</Link>
          <Link href="/sites" className="text-neutral-600 hover:text-neutral-900">Sites</Link>
        </nav>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
          <button className="text-sm text-neutral-500 hover:text-neutral-900">Sign out</button>
        </form>
      </div>
    </header>
    <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
  </div>;
}
