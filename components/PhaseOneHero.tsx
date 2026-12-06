import Link from "next/link";

type PhaseOneHeroProps = {
  variant?: "introduction" | "onboarding";
  className?: string;
};

export default function PhaseOneHero({
  variant = "introduction",
  className = "",
}: PhaseOneHeroProps) {
  const isOnboarding = variant === "onboarding";

  return (
    <section
      aria-labelledby="phaseone-hero-title"
      className={`relative isolate flex min-h-[470px] w-full items-center overflow-hidden bg-[#f4f3ec] px-6 py-16 sm:px-10 md:min-h-[540px] lg:px-16 ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -right-36 -top-48 h-[520px] w-[520px] rounded-full bg-[#dce5d7] opacity-75 blur-3xl" />
        <div className="absolute -bottom-72 left-[15%] h-[560px] w-[760px] rounded-full bg-[#e7e6d9] opacity-80 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#e8e9df]/80 to-transparent" />
        <div className="absolute bottom-0 right-[-8%] h-36 w-[70%] rounded-t-[100%] bg-[#dce3d4]/55" />
        <div className="absolute bottom-0 left-[-12%] h-24 w-[68%] rounded-t-[100%] bg-[#e4e6da]/80" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="max-w-3xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#64745f]">
            PhaseOne · Environmental assessment workspace
          </p>
          <h1 id="phaseone-hero-title" className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#202b23] sm:text-5xl lg:text-6xl">
            {isOnboarding
              ? "A clearer way to manage environmental assessments."
              : "Make better decisions about the places we work."}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-[#58645a] sm:text-lg sm:leading-8">
            {isOnboarding
              ? "Your workspace brings project records, field evidence and reporting into one organised process, from first review to final delivery."
              : "Bring site information, environmental evidence and professional reporting together in one considered workspace."}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href={isOnboarding ? "/sites" : "/login"}
              className="inline-flex min-h-14 items-center justify-center bg-[#26392c] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#344b39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]"
            >
              {isOnboarding ? "Open Phase I ESA" : "Get started"}
              <span aria-hidden="true" className="ml-5 text-lg">↗</span>
            </Link>
            <Link
              href="/esias"
              className="inline-flex min-h-14 items-center text-sm font-semibold text-[#344437] underline decoration-[#aab6a4] underline-offset-8 hover:decoration-[#344437] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]"
            >
              Explore Nigeria EIA / ESIA
            </Link>
          </div>
        </div>
      </div>
      <p aria-hidden="true" className="pointer-events-none absolute bottom-7 right-8 z-10 hidden text-[10px] font-medium tracking-[0.16em] text-[#879282] md:block">
        EVIDENCE · ASSESSMENT · REPORTING
      </p>
    </section>
  );
}
