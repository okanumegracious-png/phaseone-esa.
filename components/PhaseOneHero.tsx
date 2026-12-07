import Link from "next/link";

type PhaseOneHeroProps = {
  variant?: "introduction" | "onboarding";
  className?: string;
};

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-4 h-4 w-4" fill="none">
      <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PhaseOneHero({
  variant = "introduction",
  className = "",
}: PhaseOneHeroProps) {
  const isOnboarding = variant === "onboarding";

  return (
    <section
      aria-labelledby="phaseone-hero-title"
      className={`relative isolate flex min-h-[680px] w-full items-center overflow-hidden bg-[#17251b] px-6 py-20 sm:min-h-[740px] sm:px-10 lg:min-h-[780px] lg:px-16 ${className}`}
    >
      <img
        src="https://images.pexels.com/photos/35362846/pexels-photo-35362846.jpeg?auto=compress&cs=tinysrgb&w=2200"
        alt="Aerial view of a winding river through dense tropical forest"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        loading="eager"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.68)_0%,rgba(0,0,0,0.42)_34%,rgba(0,0,0,0.18)_65%,rgba(0,0,0,0.55)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(9,20,13,0.5)_0%,rgba(9,20,13,0.22)_60%,transparent_100%)]"
      />

      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-3xl text-white">
          <p
            className="mb-7 text-xs font-semibold uppercase tracking-[0.18em] text-white/90 sm:text-sm"
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.95), 0 1px 3px rgba(0,0,0,0.9)" }}
          >
            PhaseOne · Environmental assessment workspace
          </p>
          <h1
            id="phaseone-hero-title"
            className="max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.04em] sm:text-5xl lg:text-7xl"
            style={{ textShadow: "0 3px 18px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.95)" }}
          >
            {isOnboarding
              ? "A clearer way to manage environmental assessments."
              : "Make better decisions about the places we work."}
          </h1>
          <p
            className="mt-7 max-w-2xl text-base leading-7 text-white/95 sm:text-lg sm:leading-8"
            style={{ textShadow: "0 2px 14px rgba(0,0,0,0.95), 0 1px 3px rgba(0,0,0,0.9)" }}
          >
            {isOnboarding
              ? "Your workspace brings project records, field evidence and reporting into one organised process, from first review to final delivery."
              : "Bring site information, environmental evidence and professional reporting together in one considered workspace."}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Link
              href={isOnboarding ? "/sites" : "/welcome"}
              className="inline-flex min-h-14 items-center justify-center bg-[#26392c] px-7 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-colors hover:bg-[#344b39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {isOnboarding ? "Open Phase I ESA" : "Get started"}
              <ArrowIcon />
            </Link>
            <Link
              href="/esias"
              className="inline-flex min-h-14 items-center text-sm font-semibold text-white underline decoration-white/75 underline-offset-8 hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              style={{ textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}
            >
              Explore Nigeria EIA / ESIA
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-7 right-6 text-right text-white/90 sm:bottom-9 sm:right-10 lg:right-16">
        <p className="text-sm font-semibold" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}>
          Land, water and ecosystems
        </p>
        <p className="mt-1 text-xs sm:text-sm" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.95)" }}>
          A closer view of the environments behind every assessment
        </p>
      </div>
    </section>
  );
}
