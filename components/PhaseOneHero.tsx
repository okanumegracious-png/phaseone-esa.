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
    <svg aria-hidden="true" viewBox="0 0 560 430" className="h-auto w-full">
      <circle cx="392" cy="105" r="66" fill="#dce5d7" />
      <path d="M24 280C91 220 151 205 221 239c53 26 91 28 143-8 52-36 108-44 172-2v201H24V280Z" fill="#dce5d7" />
      <path d="M0 315c73-46 139-55 210-17 58 31 107 30 163-6 59-38 119-42 187-5v143H0V315Z" fill="#b9c9b2" />
      <path d="M0 365c77-32 139-34 204-4 68 31 122 26 187-9 56-30 111-31 169-5v83H0v-65Z" fill="#82977e" />
      <path d="M0 390c75-18 135-16 198 4 67 22 123 15 189-11 58-23 112-22 173-3v50H0v-40Z" fill="#536b57" />
      <path d="M315 430c20-34 46-54 78-62 36-9 70 1 102 28 13 11 27 23 41 34H315Z" fill="#d8dfd0" />
      <path d="M365 430c18-19 38-30 59-32 26-2 49 9 72 32H365Z" fill="#aebfa8" />
      <path d="M95 302c28-17 57-19 87-5 20 9 36 11 57 4" fill="none" stroke="#edf0e7" strokeWidth="3" strokeLinecap="round" opacity=".9" />
      <path d="M74 339c40-15 74-13 104 2 24 12 49 12 74 0" fill="none" stroke="#edf0e7" strokeWidth="2.5" strokeLinecap="round" opacity=".75" />
      <g fill="#344b39">
        <path d="M130 270c-17-23-14-45 7-61 19 16 23 37 7 61h-14Z" />
        <path d="M137 268v34" stroke="#344b39" strokeWidth="4" strokeLinecap="round" />
        <path d="M475 280c-16-22-13-42 7-58 18 15 21 35 7 58h-14Z" />
        <path d="M482 278v32" stroke="#344b39" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g fill="#647c63">
        <circle cx="93" cy="320" r="9" />
        <circle cx="107" cy="313" r="12" />
        <circle cx="118" cy="325" r="8" />
        <circle cx="430" cy="318" r="10" />
        <circle cx="444" cy="309" r="13" />
        <circle cx="457" cy="322" r="9" />
      </g>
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
