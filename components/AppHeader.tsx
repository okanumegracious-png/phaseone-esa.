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

function Chevron({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-4 w-4 shrink-0 ${open ? "rotate-180" : ""}`} fill="none">
      <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AppHeader() {
  const pathname = usePathname();
  const isOnboarding = pathname === "/welcome";
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const siteMatch = pathname.match(/^\/sites\/([^/]+)/);
  const esiaMatch = pathname.match(/^\/esias\/([^/]+)/);
  const projectId = siteMatch?.[1] || esiaMatch?.[1];
  const projectType = siteMatch ? "site" : esiaMatch ? "esia" : null;
  const projectBase = projectType === "site" ? "/sites/" + projectId : "/esias/" + projectId;

  const projectMenuGroups = projectId && projectType ? [
    {
      id: "project-overview",
      label: "Project Overview",
      items: [
        { href: projectBase, label: "Overview" },
        { href: projectBase + "#project-details", label: "Project details" },
      ],
    },
    {
      id: "field-records",
      label: "Field Records",
      items: [{ href: projectType === "site" ? projectBase + "/recon" : projectBase + "#field-records", label: "Field records" }],
    },
    {
      id: "documents",
      label: "Documents",
      items: [{ href: projectType === "site" ? projectBase + "/records" : projectBase + "#documents", label: "Documents" }],
    },
    {
      id: "report",
      label: "Report",
      items: [{ href: projectBase + "/report", label: "Report" }],
    },
    {
      id: "assessment",
      label: "Assessment",
      items: [{ href: projectBase + "#assessment", label: "Assessment" }],
    },
  ] : [];

  const linkClass = (href: string) =>
    `flex min-h-11 w-full items-center justify-between px-4 text-left text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700 ${
      pathname === href.split("#")[0] || pathname.startsWith(href.split("#")[0] + "/")
        ? "bg-emerald-50 text-emerald-900"
        : "text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950"
    }`;

  const toggleGroup = (id: string) => {
    setOpenGroups((current) => current.includes(id)
      ? current.filter((group) => group !== id)
      : [...current, id]);
  };

  const renderGroup = (group: { id: string; label: string; items: { href: string; label: string }[] }) => {
    const expanded = openGroups.includes(group.id);
    return (
      <section key={group.id} className="border-b border-neutral-100 last:border-b-0">
        <button
          type="button"
          className="flex min-h-12 w-full items-center justify-between px-4 text-left text-sm font-bold text-neutral-900 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700"
          aria-expanded={expanded}
          aria-controls={`menu-group-${group.id}`}
          onClick={() => toggleGroup(group.id)}
        >
          <span>{group.label}</span>
          <span className={"transition-transform duration-300 [transition-timing-function:var(--phaseone-spring)] " + (expanded ? "rotate-180" : "")}><Chevron open={false} /></span>
        </button>
        <div id={`menu-group-${group.id}`} aria-hidden={!expanded} className={"grid grid-rows-[0fr] [transition:grid-template-rows_360ms_var(--phaseone-spring)] " + (expanded ? "grid-rows-[1fr]" : "")}>
          <div className="min-h-0 overflow-hidden"><div className="pb-2 pl-3">
            {group.items.map((item) => (
              <Link key={item.label} href={item.href} tabIndex={expanded ? 0 : -1} className={linkClass(item.href)} onClick={() => setMenuOpen(false)}>
                <span>{item.label}</span><span aria-hidden="true" className="text-lg leading-none">›</span>
              </Link>
            ))}
          </div></div>
        </div>
      </section>
    );
  };

  return (
    <header className="no-print relative z-40 border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 md:px-8">
        <Link href="/welcome" className="shrink-0 text-base font-bold tracking-tight text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
          PhaseOne
        </Link>

        {!isOnboarding && (
          <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 items-center gap-1 md:flex">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className={`inline-flex min-h-10 items-center px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "bg-emerald-50 text-emerald-900"
                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
              }`}>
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
              onClick={() => {
                setMenuOpen((open) => !open);
                setOpenGroups((groups) => groups.length ? groups : (projectMenuGroups.length ? ["project-overview"] : ["workspace"]));
              }}
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>
        )}
      </div>

      {!isOnboarding && menuOpen && (
        <nav id="phaseone-workspace-menu" aria-label="Workspace menu" className="absolute left-0 right-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-neutral-200 bg-white p-3 shadow-[0_14px_24px_rgba(0,0,0,0.14)] md:left-auto md:right-8 md:w-80">
          <div className="mx-auto flex max-w-7xl flex-col">
            {projectMenuGroups.length > 0 && (
              <div className="mb-2">
                <p className="px-4 pb-2 pt-1 text-xs font-bold uppercase tracking-wide text-neutral-500">Project workspace</p>
                {projectMenuGroups.map(renderGroup)}
              </div>
            )}
            {renderGroup({ id: "workspace", label: "Workspace", items: navigation })}
            <section className="border-b border-neutral-100 last:border-b-0">
              <button
                type="button"
                className="flex min-h-12 w-full items-center justify-between px-4 text-left text-sm font-bold text-neutral-900 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700"
                aria-expanded={openGroups.includes("account")}
                aria-controls="menu-group-account"
                onClick={() => toggleGroup("account")}
              >
                <span>Account</span>
                <Chevron open={openGroups.includes("account")} />
              </button>
              {openGroups.includes("account") && (
                <div id="menu-group-account" className="pb-2 pl-3">
                  <form action={async () => { await signOut({ callbackUrl: "/login" }); }}>
                    <button type="submit" className="flex min-h-11 w-full items-center px-4 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-700">
                      Sign out
                    </button>
                  </form>
                </div>
              )}
            </section>
          </div>
        </nav>
      )}
    </header>
  );
}
