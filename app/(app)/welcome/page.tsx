import Link from "next/link";

const steps = [
  { number: "01", title: "Understand the assignment", body: "Start by identifying the client or proponent, project purpose, site location, sector, scope of work and applicable assessment requirements. Keep project information accurate and use the correct workspace for the assignment." },
  { number: "02", title: "Create a project or site record", body: "Open the relevant workspace and create a new assessment or site. Enter the client, location, project description and other required details. Records are saved to your organisation's workspace." },
  { number: "03", title: "Collect and organise evidence", body: "Capture site observations, photographs, documents, environmental and social baseline information, and other supporting records. Label uploads clearly and connect them to the correct project or site." },
  { number: "04", title: "Review findings and requirements", body: "Work through the relevant assessment stages, identify potential impacts and risks, record findings, and check applicable statutory, regulatory and lender requirements. Keep a clear record of evidence and decisions." },
  { number: "05", title: "Prepare, review and finalise reports", body: "Compile the assessment outputs, review the findings for completeness, resolve outstanding items and prepare the report for the appropriate technical review and approval. Export or print the final report where the workflow supports it." },
];

export default function WelcomePage() {
  return <div className="space-y-10">
    <section className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white px-6 py-9 md:px-10 md:py-12">
      <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-emerald-100/70 blur-3xl" />
      <div className="relative max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">Welcome to PhaseOne</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">Your assessment workspace, from first site visit to final report.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-600 md:text-base">This short guide introduces the platform and the typical process for managing an environmental assessment. Read through the steps, then choose the workspace that matches the type of assessment you need to carry out.</p>
        <div className="mt-6 flex flex-wrap gap-3 text-xs text-neutral-600">
          <span className="rounded-full border bg-white/80 px-3 py-1.5">Nigeria EIA / ESIA</span>
          <span className="rounded-full border bg-white/80 px-3 py-1.5">Phase I Environmental Site Assessment</span>
          <span className="rounded-full border bg-white/80 px-3 py-1.5">Private organisation workspace</span>
        </div>
      </div>
    </section>

    <section className="space-y-5">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Getting started</p><h2 className="mt-1 text-2xl font-semibold tracking-tight">The process, step by step</h2><p className="mt-2 text-sm text-neutral-500">A practical overview for new users. The exact stages and required outputs depend on the selected assessment type and project scope.</p></div>
      <div className="grid gap-3 md:grid-cols-2">
        {steps.map((step, index) => <article key={step.number} className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex items-start gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-sm font-semibold text-emerald-800">{step.number}</span><div><h3 className="font-semibold text-neutral-900">{step.title}</h3><p className="mt-2 text-sm leading-6 text-neutral-600">{step.body}</p></div></div>
        </article>)}
      </div>
    </section>

    <section className="rounded-2xl border border-neutral-200 bg-white p-6 md:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Choose your workspace</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight">Where would you like to begin?</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">PhaseOne contains two assessment workflows. Select the one that corresponds to your assignment. You can return to this welcome page at any time using the PhaseOne navigation link.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Workspace 01</div>
          <h3 className="mt-2 text-lg font-semibold text-neutral-950">Nigeria EIA / ESIA</h3>
          <p className="mt-2 min-h-20 text-sm leading-6 text-neutral-600">For environmental and social impact assessment assignments in Nigeria, including project intake, baseline studies, stakeholder engagement, impact assessment, ESMP development and regulatory tracking.</p>
          <Link href="/esias" className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2">Open Nigeria EIA workspace <span aria-hidden="true" className="ml-2">→</span></Link>
        </div>
        <div className="rounded-xl border border-neutral-300 bg-neutral-50 p-5">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-600">Workspace 02</div>
          <h3 className="mt-2 text-lg font-semibold text-neutral-950">Phase I ESA</h3>
          <p className="mt-2 min-h-20 text-sm leading-6 text-neutral-600">For property and site due-diligence assignments, including site intake, historical and environmental records, reconnaissance, photographs, findings and Phase I ESA report preparation.</p>
          <Link href="/sites" className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-neutral-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2">Open Phase I ESA workspace <span aria-hidden="true" className="ml-2">→</span></Link>
        </div>
      </div>
    </section>
    <p className="pb-2 text-center text-xs text-neutral-400">PhaseOne · Environmental assessment and reporting workspace</p>
  </div>;
}
