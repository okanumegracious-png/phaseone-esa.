import Link from "next/link";
import { requireSession } from "@/lib/session";
import { signOut } from "@/auth";
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return <div className="min-h-screen bg-neutral-50">
    <header className="no-print border-b bg-white">
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
        <nav className="flex items-center gap-2 md:gap-3 text-sm min-w-0">
          <Link href="/esias" className="font-semibold tracking-tight text-neutral-950 shrink-0 mr-2">PhaseOne</Link>
          <Link
            href="/esias"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-2 font-semibold text-emerald-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-700 hover:bg-emerald-100 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            Nigeria ESIA
          </Link>
          <Link
            href="/sites"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-neutral-300 bg-white px-3 py-2 font-medium text-neutral-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-950 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2"
          >
            Phase I ESA
          </Link>
        </nav>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
          <button className="text-xs md:text-sm text-neutral-500 hover:text-neutral-900">Sign out</button>
        </form>
      </div>
    </header>
    <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">{children}</main>
  </div>;
}
