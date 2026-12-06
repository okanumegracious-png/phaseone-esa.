import Link from "next/link";
import PhaseOneHero from "@/components/PhaseOneHero";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#fafaf8]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 sm:px-10 lg:px-16">
        <Link href="/" className="text-lg font-bold tracking-tight text-neutral-900">PhaseOne</Link>
        <Link href="/login" className="text-sm font-semibold text-neutral-700 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-950">
          Sign in
        </Link>
      </header>
      <PhaseOneHero variant="introduction" />
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:px-10 md:grid-cols-2 lg:px-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64745f]">One workspace, two workflows</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950">Environmental assessment, organised from the start.</h2>
        </div>
        <p className="max-w-xl text-base leading-7 text-neutral-600">
          Manage Nigeria EIA / ESIA assignments and Phase I Environmental Site Assessments with structured project records, field evidence and reporting workflows.
        </p>
      </section>
      <footer className="px-6 pb-8 text-center text-xs text-neutral-400">Built by Gracious</footer>
    </main>
  );
}
