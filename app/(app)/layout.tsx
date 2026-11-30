import Link from "next/link";
import { requireSession } from "@/lib/session";
import { signOut } from "@/auth";
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return <div className="min-h-screen bg-neutral-50">
    <header className="no-print border-b bg-white">
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
        <nav className="flex items-center gap-5 md:gap-8 text-sm min-w-0">
          <Link href="/esias" className="font-semibold tracking-tight text-neutral-950 shrink-0">PhaseOne</Link>
          <Link href="/esias" className="text-emerald-800 font-medium hover:text-emerald-950">Nigeria ESIA</Link>
          <Link href="/sites" className="text-neutral-500 hover:text-neutral-900">Phase I ESA</Link>
        </nav>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
          <button className="text-xs md:text-sm text-neutral-500 hover:text-neutral-900">Sign out</button>
        </form>
      </div>
    </header>
    <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">{children}</main>
  </div>;
}
