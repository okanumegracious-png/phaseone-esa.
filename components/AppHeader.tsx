"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const navigation = [
  { href: "/esias", label: "Nigeria ESIA" },
  { href: "/sites", label: "Phase I ESA" },
  { href: "/library", label: "Knowledge library" },
  { href: "/templates", label: "Report templates" },
];

function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function AppHeader() {
  const pathname = usePathname();
  const isOnboarding = pathname === "/welcome";
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = (href: string) =>
    `inline-flex min-h-10 items-center px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
      pathname === href || pathname.startsWith(href + "/")
        ? "bg-emerald-50 text-emerald-900"
        : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
    }`;

  const menuLinkClass = (href: string) =>
    `flex min-h-12 w-full items-center justify-between px-4 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700 ${
      pathname === href || pathname.startsWith(href + "/")
        ? "bg-emerald-50 text-emerald-900"
        : "bg-white text-neutral-800 hover:bg-neutral-50"
    }`;

  return (
    <header className="no-print relative z-40 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 md:px-8">
        <Link href="/welcome" className="shrink-0 text-base font-bold tracking-tight text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
          PhaseOne
        </Link>

        {!isOnboarding && (
          <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 items-center gap-1 md:flex">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className={linkClass(item.href)}>
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {!isOnboarding && (
          <div className="ml-auto flex shrink-0 items-center">
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center bg-transparent p-2 text-neutral-800 hover:text-neutral-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="phaseone-workspace-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        )}
      </div>

      {!isOnboarding && menuOpen && (
        <nav id="phaseone-workspace-menu" aria-label="Workspace menu" className="absolute left-0 right-0 top-full border-b border-neutral-200 bg-white p-3 shadow-[0_14px_24px_rgba(0,0,0,0.14)] md:left-auto md:right-8 md:w-72">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className={menuLinkClass(item.href)} onClick={() => setMenuOpen(false)}>
                <span>{item.label}</span>
                <span aria-hidden="true" className="text-lg leading-none">›</span>
              </Link>
            ))}
            <div className="mt-1 pt-1">
              <form action={async () => { await signOut({ callbackUrl: "/login" }); }}>
                <button type="submit" className="flex min-h-12 w-full items-center px-4 text-left text-sm font-semibold text-neutral-700 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700">
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
