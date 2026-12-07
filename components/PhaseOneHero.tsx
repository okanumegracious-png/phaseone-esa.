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

function EnvironmentalLandscape() {
  return (
    <div className="relative h-[340px] w-full overflow-hidden bg-[#c5cfc1] sm:h-[440px] lg:h-[540px]">
      <img
        src="https://images.pexels.com/photos/35362846/pexels-photo-35362846.jpeg?auto=compress&cs=tinysrgb&w=1800"
        alt="Aerial photograph of a winding river through dense tropical forest"
        className="absolute inset-0 h-full w-full object-cover object-center"
        loading="eager"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#15251b]/55 via-[#15251b]/5 to-transparent" />
      <div className="absolute bottom-7 left-7 right-7 text-white sm:bottom-9 sm:left-9">
        <p className="text-sm font-semibold tracking-wide">Land, water and ecosystems</p>
        <p className="mt-1 max-w-sm text-sm leading-6 text-white/90">
          A closer view of the environments behind every assessment
        </p>
      </div>
    </div>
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
      className={`relative isolate flex min-h-[620px] w-full items-center overflow-hidden bg-[#f4f3ec] px-6 py-16 sm:px-10 lg:min-h-[660px] lg:px-16 ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -right-32 -top-44 h-[520px] w-[520px] rounded-full bg-[#dce5d7] opacity-70 blur-3xl sm:-right-20 sm:-top-52" />
        <div className="absolute -bottom-72 left-[18%] h-[560px] w-[760px] rounded-full bg-[#e7e6d9] opacity-80 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#e8e9df]/80 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div className="max-w-2xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#64745f]">
            PhaseOne · Environmental assessment workspace
          </p>
          <h1 id="phaseone-hero-title" className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#202b23] sm:text-5xl lg:text-6xl">
            {isOnboarding
              ? "A clearer way to manage environmental assessments."
              : "Make better decisions about the places we work."}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#58645a] sm:text-lg sm:leading-8">
            {isOnboarding
              ? "Your workspace brings project records, field evidence and reporting into one organised process, from first review to final delivery."
              : "Bring site information, environmental evidence and professional reporting together in one considered workspace."}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href={isOnboarding ? "/sites" : "/welcome"}
              className="inline-flex min-h-14 items-center justify-center bg-[#26392c] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#344b39] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]"
            >
              {isOnboarding ? "Open Phase I ESA" : "Get started"}
              <ArrowIcon />
            </Link>
            <Link
              href="/esias"
              className="inline-flex min-h-14 items-center text-sm font-semibold text-[#344437] underline decoration-[#aab6a4] underline-offset-8 hover:decoration-[#344437] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]"
            >
              Explore Nigeria EIA / ESIA
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[510px] lg:max-w-none">
          <div aria-hidden="true" className="absolute inset-x-[8%] bottom-[5%] h-[72%] rounded-full bg-[#dce5d7]/70 blur-3xl" />
          <div className="relative">
            <EnvironmentalLandscape />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute bottom-7 right-8 z-10 hidden text-[10px] font-medium tracking-[0.16em] text-[#879282] md:block">
        EVIDENCE · ASSESSMENT · REPORTING
      </div>
    </section>
  );
}
