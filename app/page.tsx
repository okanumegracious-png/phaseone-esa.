import Link from "next/link";
import PhaseOneHero from "@/components/PhaseOneHero";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#fafaf8]">
      <header className="mx-auto flex min-h-[76px] w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]"
        >
          PhaseOne
        </Link>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center rounded-[4px] bg-[#26392c] px-6 text-sm font-semibold text-white shadow-[0_2px_5px_rgba(18,34,23,0.16)] transition-colors hover:bg-[#1c2d21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#26392c] active:bg-[#17251b]"
        >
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
