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
      className={`relative isolate flex min-h-[600px] w-full items-center overflow-hidden bg-[#17251b] px-5 py-16 sm:min-h-[700px] sm:px-10 sm:py-20 lg:min-h-[760px] lg:px-16 ${className}`}
    >
      <img
        src="https://images.pexels.com/photos/35362846/pexels-photo-35362846.jpeg?auto=compress&cs=tinysrgb&w=2200"
        alt="Aerial view of a winding river through dense tropical forest"
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
        loading="eager"
        fetchPriority="high"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.72)_22%,rgba(0,0,0,0.34)_58%,rgba(0,0,0,0.58)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(7,16,10,0.56)_0%,rgba(7,16,10,0.3)_58%,rgba(7,16,10,0.08)_100%)]"
      />

      <div className="relative z-20 mx-auto w-full max-w-7xl">
        <div className="max-w-3xl text-white">
          <p
            className="mb-6 text-xs font-semibold uppercase tracking-[0.16em] text-white sm:mb-7 sm:text-sm"
            style={{ textShadow: "0 3px 5px rgba(0,0,0,1), 0 7px 22px rgba(0,0,0,0.98)" }}
          >
            PhaseOne · Environmental assessment workspace
          </p>
          <h1
            id="phaseone-hero-title"
            className="max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.035em] drop-shadow-[0_5px_18px_rgba(0,0,0,1)] sm:text-5xl lg:text-7xl"
            style={{ textShadow: "0 3px 5px rgba(0,0,0,1), 0 8px 26px rgba(0,0,0,0.98)" }}
          >
            {isOnboarding
              ? "A clearer way to manage environmental assessments."
              : "Make better decisions about the places we work."}
          </h1>
          <p
            className="mt-6 max-w-2xl text-base leading-7 text-white sm:mt-7 sm:text-lg sm:leading-8"
            style={{ textShadow: "0 2px 5px rgba(0,0,0,1), 0 6px 20px rgba(0,0,0,0.98)" }}
          >
            {isOnboarding
              ? "Your workspace brings project records, field evidence and reporting into one organised process, from first review to final delivery."
              : "Bring site information, environmental evidence and professional reporting together in one considered workspace."}
          </p>
          <div className="mt-8 flex w-full flex-col items-stretch gap-4 sm:mt-10 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-5">
            <Link
              href={isOnboarding ? "/sites" : "/welcome"}
              className="inline-flex min-h-14 items-center justify-center bg-[#26392c] px-6 text-center text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.42)] transition-colors hover:bg-[#344b39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-7"
            >
              {isOnboarding ? "Open Phase I ESA" : "Get started"}
              <ArrowIcon />
            </Link>
            <Link
              href="/esias"
              className="inline-flex min-h-12 items-center justify-center text-sm font-semibold text-white underline decoration-white/75 underline-offset-8 hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:justify-start"
              style={{ textShadow: "0 3px 5px rgba(0,0,0,1), 0 7px 18px rgba(0,0,0,0.98)" }}
            >
              Explore Nigeria EIA / ESIA
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-7 right-6 z-20 hidden max-w-sm text-right text-white/95 sm:bottom-9 sm:right-10 sm:block lg:right-16">
        <p className="text-sm font-semibold" style={{ textShadow: "0 3px 5px rgba(0,0,0,1), 0 6px 16px rgba(0,0,0,0.98)" }}>
          Land, water and ecosystems
        </p>
        <p className="mt-1 text-xs sm:text-sm" style={{ textShadow: "0 2px 5px rgba(0,0,0,1), 0 5px 14px rgba(0,0,0,0.98)" }}>
          A closer view of the environments behind every assessment
        </p>
      </div>
    </section>
  );
}
