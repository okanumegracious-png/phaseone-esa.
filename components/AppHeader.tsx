"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut } from "next-auth/react";

const navigation = [
  { href: "/esias", label: "Nigeria ESIA" },
  { href: "/sites", label: "Phase I ESA" },
  { href: "/library", label: "Knowledge" },
  { href: "/templates", label: "Templates" },
];

export default function AppHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkStyle = "inline-flex min-h-10 items-center justify-center px-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2";
  const mobileLinkStyle = "flex min-h-12 w-full items-center justify-between bg-white px-4 text-left text-sm font-semibold text-neutral-800 shadow-sm hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700";

  return (
    <header className="no-print relative z-50 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:px-8">
        <Link href="/welcome" onClick={() => setMenuOpen(false)} className="shrink-0 text-base font-bold tracking-tight text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-4">
          PhaseOne
        </Link>

        <nav aria-label="Main navigation" className="hidden min-w-0 items-center gap-1 md:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className={linkStyle}>
              {item.label}
            </Link>
          ))}
          <form action={async () => { await signOut({ callbackUrl: "/login" }); }}>
            <button type="submit" className="ml-2 inline-flex min-h-10 items-center justify-center bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2">
              Sign out
            </button>
          </form>
        </nav>

        <div className="md:hidden">
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center border border-neutral-300 bg-white text-neutral-900 shadow-sm hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            {menuOpen ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-main-navigation" aria-label="Mobile navigation" className="absolute left-0 right-0 top-16 border-b border-neutral-200 bg-neutral-50 p-4 shadow-[0_12px_24px_rgba(0,0,0,0.16)] md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className={mobileLinkStyle}>
                <span>{item.label}</span>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-neutral-500" fill="none">
                  <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))}
            <form action={async () => { await signOut({ callbackUrl: "/login" }); }}>
              <button type="submit" className="flex min-h-12 w-full items-center justify-center bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2">
                Sign out
              </button>
            </form>
          </div>
        </nav>
      )}
    </header>
  );
}
