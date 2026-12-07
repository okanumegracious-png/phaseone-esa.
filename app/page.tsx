import Link from "next/link";
import PhaseOneHero from "@/components/PhaseOneHero";

function FolderIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none"><path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h4l2 2h6a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M3.8 10h16.4" stroke="currentColor" strokeWidth="1.6"/></svg>;
}
function ClockIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6"/><path d="M12 7v5l3.2 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>;
}
function ShieldIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none"><path d="M12 3 19 6v5.5c0 4.4-2.8 7.6-7 9.5-4.2-1.9-7-5.1-7-9.5V6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function WorkspacePreview() {
  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      <div className="absolute -inset-4 rounded-[22px] bg-[#203d2b]/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.2)]">
        <div className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#294d36]"/><span className="text-xs font-bold tracking-tight text-slate-900">PhaseOne</span><span className="ml-2 hidden text-[11px] text-slate-400 sm:inline">/ Project workspace</span></div>
          <div className="text-[10px] font-medium text-slate-500">ENVIRONMENTAL ASSESSMENT</div>
        </div>
        <div className="grid min-h-[340px] grid-cols-[126px_1fr] sm:grid-cols-[158px_1fr]">
          <aside className="border-r border-slate-100 bg-slate-50 p-3 sm:p-4">
            <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Workspace</p>
            {["Overview","Project details","Field records","Documents","Report"].map((item,i)=><div key={item} className={`mb-1 flex items-center gap-2 rounded px-2 py-2 text-[10px] sm:text-[11px] ${i===0?"bg-[#e8f0e9] font-semibold text-[#294d36]":"text-slate-500"}`}><span className={`h-1.5 w-1.5 rounded-full ${i===0?"bg-[#3e714d]":"bg-slate-300"}`}/>{item}</div>)}
            <div className="mt-8 border-t border-slate-200 pt-3"><p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">Assessment</p><p className="mt-2 text-[10px] text-slate-500">Evidence register</p><p className="mt-2 text-[10px] text-slate-500">Workstreams</p></div>
          </aside>
          <div className="min-w-0 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#52715a]">PROJECT WORKSPACE</p><h3 className="mt-2 text-base font-semibold tracking-tight text-slate-900 sm:text-xl">Riverside Industrial Site</h3><p className="mt-1 text-[10px] text-slate-500 sm:text-xs">Phase I Environmental Site Assessment</p></div><span className="shrink-0 bg-[#e8f0e9] px-2 py-1 text-[9px] font-semibold text-[#315b3c] sm:text-[10px]">IN PROGRESS</span></div>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              {[["12","Field records"],["28","Photographs"],["6","Documents"]].map(([n,l])=><div key={l} className="bg-slate-50 p-2.5 sm:p-3"><p className="text-lg font-semibold text-slate-900 sm:text-xl">{n}</p><p className="mt-1 text-[9px] text-slate-500 sm:text-[10px]">{l}</p></div>)}
            </div>
            <div className="mt-5"><div className="mb-2 flex items-center justify-between"><p className="text-[11px] font-semibold text-slate-800 sm:text-xs">Assessment progress</p><p className="text-[10px] font-semibold text-[#3e714d]">68%</p></div><div className="h-1.5 bg-slate-100"><div className="h-full w-[68%] bg-[#477653]"/></div></div>
            <div className="mt-5 border-t border-slate-100 pt-4"><div className="mb-3 flex items-center justify-between"><p className="text-[11px] font-semibold text-slate-800 sm:text-xs">Recent project activity</p><span className="text-[9px] text-slate-400">VIEW ALL</span></div>
              {[["Site reconnaissance notes added","Field records · Today"],["Historical map uploaded","Documents · Yesterday"],["Photo log updated","Evidence · 2 days ago"]].map(([a,b])=><div key={a} className="flex items-center justify-between gap-2 border-t border-slate-100 py-2.5 first:border-0"><div className="min-w-0"><p className="truncate text-[10px] font-medium text-slate-700 sm:text-[11px]">{a}</p><p className="mt-0.5 text-[9px] text-slate-400">{b}</p></div><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5c8965]"/></div>)}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[10px] text-slate-400">Illustrative workspace preview</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <header className="mx-auto flex min-h-[76px] w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16">
        <Link href="/" className="text-lg font-bold tracking-tight text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]">PhaseOne</Link>
        <div className="flex items-center gap-4"><Link href="/login" className="text-sm font-semibold text-slate-700 hover:text-[#26392c]">Sign in</Link><Link href="/signup" className="inline-flex min-h-11 items-center justify-center bg-[#26392c] px-6 text-sm font-semibold text-white hover:bg-[#1c2d21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#26392c]">Create an account</Link></div>
      </header>

      <section aria-labelledby="phaseone-hero-title" className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 sm:px-10 md:grid-cols-2 md:py-24 lg:gap-16 lg:px-16">
        <div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">Environmental assessment workspace</p>
          <h1 id="phaseone-hero-title" className="max-w-xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem]">The auditable workspace for <span className="text-emerald-700">ESIA and Phase I</span> assessments.</h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Stop chasing PDFs, formatting Word documents, and writing repetitive reports. PhaseOne brings your field data, regulatory evidence, and report drafting into one secure, centralized platform.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/signup" className="inline-flex min-h-12 items-center justify-center bg-[#26392c] px-6 text-sm font-semibold text-white hover:bg-[#1c2d21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]">Create your workspace</Link>
            <a href="#how-it-works" className="inline-flex min-h-12 items-center text-sm font-semibold text-slate-700 underline decoration-slate-400 underline-offset-4 hover:text-emerald-800">See how it works ↓</a>
          </div>
         </div>
        <WorkspacePreview />
      </section>

      <section aria-label="Standards alignment" className="border-y border-slate-100 bg-[#f8faf8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-8 sm:px-10 lg:px-16">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Built to align with</p>
          <div className="grid grid-cols-2 gap-5 text-center sm:grid-cols-4 sm:gap-8">
            {["ASTM E1527-21","IFC Performance Standards","FMEnv","NESREA"].map((standard)=><div key={standard} className="flex min-h-12 items-center justify-center text-sm font-bold tracking-tight text-[#26392c]">{standard}</div>)}
          </div>
        </div>
      </section>

      <section aria-labelledby="problem-title" className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">The problem</p>
            <h2 id="problem-title" className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">The hidden cost of traditional environmental reporting.</h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600">Your senior consultants didn’t spend years earning their credentials to spend 20 hours a week formatting exhibits and hunting for baseline studies.</p>
          </div>
          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            <article><div className="mb-5 flex h-11 w-11 items-center justify-center bg-[#e5eee6] text-[#315b3c]"><FolderIcon/></div><h3 className="text-lg font-bold text-slate-900">Evidence is scattered.</h3><p className="mt-3 text-sm leading-7 text-slate-600">Field photos are on a phone, baseline studies are buried in a Dropbox folder, and stakeholder logs are in a notebook. Assembling the pieces takes longer than the actual analysis.</p></article>
            <article><div className="mb-5 flex h-11 w-11 items-center justify-center bg-[#e5eee6] text-[#315b3c]"><ClockIcon/></div><h3 className="text-lg font-bold text-slate-900">Billable hours lost to drafting.</h3><p className="mt-3 text-sm leading-7 text-slate-600">Writing the same regulatory frameworks and baseline descriptions over and over drains your firm’s margins. You are paying senior rates for junior copy-pasting.</p></article>
            <article><div className="mb-5 flex h-11 w-11 items-center justify-center bg-[#e5eee6] text-[#315b3c]"><ShieldIcon/></div><h3 className="text-lg font-bold text-slate-900">Weak audit trails.</h3><p className="mt-3 text-sm leading-7 text-slate-600">Lenders and regulators are demanding stricter evidence. Unsourced claims and missing citations lead to delayed approvals, rejected reports, and professional liability.</p></article>
          </div>
          <p className="mx-auto mt-16 max-w-4xl text-center text-lg font-bold leading-8 text-slate-900">PhaseOne fixes this. We built a workspace that connects your evidence directly to your report, so your team can focus on the science, not the formatting.</p>
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="how-title" className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">How it works</p>
          <h2 id="how-title" className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">From first site visit to final report.</h2>
          <p className="mt-5 text-base leading-7 text-slate-600">PhaseOne guides you through a structured, compliant workflow, keeping your evidence and your writing connected at every stage.</p>
        </div>
        <div className="relative mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {[
            ["01","Intake & Scoping","Start with the regulatory context. Log the project details, lender requirements (IFC/AfDB), and FMEnv screening categories to establish a clear, compliant baseline."],
            ["02","Evidence Collection","Add baseline studies, field photos, GIS coordinates, and stakeholder logs. PhaseOne securely indexes your project records so they can be organised and referenced."],
            ["03","AI-Assisted Drafting","Generate report sections from your assessment materials. Review AI-assisted text alongside its supporting evidence and verify every source before it enters the report."],
            ["04","Review & Export","Senior consultants review, edit, and sign off on the final report. Prepare a consistent document for export using your firm’s reporting format."]
          ].map(([n,t,d])=><article key={n} className="relative border-t-2 border-[#426b4b] pt-5">
            <p className="text-5xl font-bold leading-none tracking-tight text-[#d6e3d8]">{n}</p>
            <h3 className="mt-5 text-xl font-bold text-slate-900">{t}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">{d}</p>
          </article>)}
        </div>
        <div className="mt-12">
          <Link href="/welcome" className="inline-flex min-h-12 items-center justify-center bg-[#26392c] px-7 text-sm font-semibold text-white hover:bg-[#1c2d21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c]">Start your first assessment</Link>
        </div>
      </section>

      <section aria-labelledby="features-title" className="bg-[#f5f7f5]">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">A connected reporting toolkit</p>
            <h2 id="features-title" className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">The details behind a defensible report.</h2>
            <p className="mt-5 text-base leading-7 text-slate-600">Keep the source material, firm knowledge and final document connected instead of rebuilding the same context for every assessment.</p>
          </div>
          <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
            <article className="min-w-0">
              <div className="mb-6 flex min-h-[190px] flex-col justify-between bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3"><span className="text-xs font-bold text-slate-800">Report excerpt</span><span className="text-[10px] text-slate-400">SECTION 4.2</span></div>
                <p className="py-5 text-sm leading-7 text-slate-700">The site is underlain by predominantly sandy deposits, with localised areas of made ground identified during the assessment<span className="ml-1 align-super text-xs font-bold text-[#347348]">[1]</span>.</p>
                <div className="flex items-start gap-3 border-t border-slate-100 pt-3"><span className="text-xs font-bold text-[#347348]">[1]</span><div><p className="text-xs font-semibold text-slate-800">Source record</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Baseline study · Ground conditions · Page 18</p></div></div>
              </div>
              <h3 className="text-xl font-bold text-slate-900">Source citations</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Trace report statements back to the evidence used to prepare them. Review the referenced document, field record or observation before accepting a finding.</p>
            </article>
            <article className="min-w-0">
              <div className="mb-6 min-h-[190px] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3"><span className="text-xs font-bold text-slate-800">Firm knowledge base</span><span className="text-[10px] text-[#52715a]">LIBRARY</span></div>
                <div className="mt-4 space-y-3">
                  {[["Baseline studies","12 documents"],["Previous ESIA reports","08 documents"],["Regulatory guidance","06 documents"]].map(([a,b])=><div key={a} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center bg-[#e8f0e9] text-xs font-bold text-[#315b3c]">▤</span><span className="text-xs font-medium text-slate-700">{a}</span></div><span className="text-[10px] text-slate-400">{b}</span></div>)}
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900">Knowledge base</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Keep useful reports, baseline studies and reference materials organised for your team. Bring relevant firm knowledge into a new assessment when it applies.</p>
            </article>
            <article className="min-w-0">
              <div className="mb-6 min-h-[190px] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3"><span className="text-xs font-bold text-slate-800">Report settings</span><span className="text-[10px] text-[#52715a]">TEMPLATES</span></div>
                <div className="mt-4 border border-slate-200 p-4">
                  <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center bg-[#e8f0e9] text-sm font-bold text-[#315b3c]">W</div><div><p className="text-xs font-semibold text-slate-800">Company ESIA Report</p><p className="mt-1 text-[10px] text-slate-400">Firm document format</p></div></div>
                  <div className="mt-4 space-y-2"><div className="h-1.5 w-full bg-slate-100"/><div className="h-1.5 w-4/5 bg-slate-100"/><div className="h-1.5 w-11/12 bg-slate-100"/></div>
                  <p className="mt-4 text-[10px] font-semibold text-[#52715a]">Branding · Section order · Formatting</p>
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900">Custom templates</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Keep report structure and presentation consistent with your firm’s standards. Prepare deliverables around the format your reviewers and clients expect.</p>
            </article>
          </div>
          <p className="mt-8 text-xs leading-5 text-slate-500">Interface previews are illustrative. Feature availability depends on the assessment workflow and workspace configuration.</p>
        </div>
      </section>

      <section aria-labelledby="who-title" className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">Who it's for</p>
            <h2 id="who-title" className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Built around the way environmental teams work.</h2>
            <p className="mt-5 text-base leading-7 text-slate-600">Whether you work independently or across a larger practice, keep assessment work organised and easier to review.</p>
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            <article className="border-t-2 border-[#426b4b] pt-5">
              <h3 className="text-xl font-bold text-slate-900">Independent Consultants</h3>
              <p className="mt-3 text-base leading-7 text-slate-600">Stop working nights and weekends assembling exhibits.</p>
            </article>
            <article className="border-t-2 border-[#426b4b] pt-5">
              <h3 className="text-xl font-bold text-slate-900">Boutique Firms</h3>
              <p className="mt-3 text-base leading-7 text-slate-600">Keep your standard templates and institutional knowledge in one place.</p>
            </article>
            <article className="border-t-2 border-[#426b4b] pt-5">
              <h3 className="text-xl font-bold text-slate-900">Large Enterprises</h3>
              <p className="mt-3 text-base leading-7 text-slate-600">Procurement-ready security, SSO, and dedicated onboarding.</p>
              <p className="mt-3 text-xs leading-5 text-slate-500">Enterprise security reviews and onboarding can be discussed with our team. SSO is part of the enterprise rollout roadmap.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="pricing" aria-labelledby="pricing-title" className="bg-[#f5f7f5]">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">Straightforward plans</p>
            <h2 id="pricing-title" className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">A workspace that grows with your practice.</h2>
            <p className="mt-5 text-base leading-7 text-slate-600">Choose a starting point for your team. We currently arrange subscriptions directly, so you can discuss onboarding and fit before payment.</p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            <article className="flex flex-col bg-white p-7 shadow-sm"><p className="text-sm font-bold text-[#315b3c]">Starter</p><p className="mt-4 text-4xl font-bold tracking-tight text-slate-950">$199<span className="ml-1 text-sm font-medium text-slate-500">/ month</span></p><p className="mt-3 text-sm leading-6 text-slate-600">For independent consultants and small teams getting their assessment workflow organised.</p><ul className="mt-7 flex-1 space-y-3 text-sm text-slate-700"><li>1 organisation workspace</li><li>Up to 5 active projects</li><li>Evidence and project records</li><li>Branded PDF report output</li></ul><Link href="/signup" className="mt-8 inline-flex min-h-12 items-center justify-center bg-[#26392c] px-5 text-sm font-semibold text-white hover:bg-[#1c2d21]">Start with Starter</Link></article>
            <article className="flex flex-col bg-[#203629] p-7 text-white shadow-sm"><p className="text-sm font-bold text-white">Professional</p><p className="mt-4 text-4xl font-bold tracking-tight">$499<span className="ml-1 text-sm font-medium text-white/70">/ month</span></p><p className="mt-3 text-sm leading-6 text-white/75">For established environmental practices managing a steady pipeline of assignments.</p><ul className="mt-7 flex-1 space-y-3 text-sm text-white/90"><li>Unlimited projects</li><li>Organisation knowledge base</li><li>Custom report branding and templates</li><li>AI-assisted drafting access as the capability rolls out</li></ul><Link href="/signup" className="mt-8 inline-flex min-h-12 items-center justify-center bg-white px-5 text-sm font-semibold text-[#203629] hover:bg-slate-100">Choose Professional</Link></article>
            <article className="flex flex-col bg-white p-7 shadow-sm"><p className="text-sm font-bold text-[#315b3c]">Enterprise</p><p className="mt-4 text-4xl font-bold tracking-tight text-slate-950">Custom</p><p className="mt-3 text-sm leading-6 text-slate-600">For larger organisations with procurement, security and support requirements.</p><ul className="mt-7 flex-1 space-y-3 text-sm text-slate-700"><li>Project and workspace needs scoped with your team</li><li>Dedicated support arrangements</li><li>Security review on request</li><li>SSO options discussed as part of enterprise rollout</li></ul><a href="#walkthrough" className="mt-8 inline-flex min-h-12 items-center justify-center border border-[#26392c] px-5 text-sm font-semibold text-[#26392c] hover:bg-[#f3f6f3]">Discuss Enterprise</a></article>
          </div>
          <p className="mt-7 text-center text-xs leading-5 text-slate-500">Prices are listed in USD. Subscription activation and payment are arranged directly with PhaseOne; no checkout is processed on this page.</p>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#55715b]">Frequently asked questions</p>
            <h2 id="faq-title" className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Clear answers before you bring your work into PhaseOne.</h2>
            <p className="mt-5 text-base leading-7 text-slate-600">A few practical questions about professional control, templates, evidence and the way your organisation's workspace is handled.</p>
          </div>

          <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Does AI replace my professional judgment?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">No. PhaseOne is built to support environmental professionals, not replace them. Where AI-assisted drafting is enabled, it helps prepare draft material from assessment information. A qualified consultant remains responsible for checking the evidence, editing the findings and approving or signing the report. AI does not make regulatory decisions or sign off an assessment.</p>
            </details>

            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Can I use my firm's existing report template?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">PhaseOne currently supports high-fidelity, browser-printable PDF reports with your organisation's logo, header, footer and report settings. Native DOCX template merging is on our immediate product roadmap. Talk to us about your firm's template requirements and we can discuss the best current workflow.</p>
            </details>

            <details id="security" className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                How is our project data secured?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">PhaseOne uses authenticated access, organisation-scoped records, private object storage and HTTPS connections to protect data in transit. Storage credentials remain server-side. For enterprise procurement, we provide a security review on request so your team can assess the controls and infrastructure relevant to your requirements.</p>
            </details>

            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Does PhaseOne support both Phase I ESA and Nigeria EIA / ESIA?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">Yes. PhaseOne has separate workspaces for Phase I Environmental Site Assessments and Nigeria EIA / ESIA assignments. Each workflow has its own project records and assessment stages, while using the same organisation workspace.</p>
            </details>

            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Can our team reuse previous reports and baseline studies?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">Yes. Your organisation can maintain a private knowledge library, organise reference documents with categories and tags, and select relevant documents for an individual assessment. Reused material should still be checked for its location, date, scope and suitability before it is relied on in a new report.</p>
            </details>

            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Are report citations generated and verified automatically?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">PhaseOne's evidence register lets consultants connect report claims to source records and track verification, including who checked a citation and when. AI-assisted citation discovery is on the product roadmap. Today, consultants retain control of source selection and must verify that each reference supports the statement before it is used.</p>
            </details>

            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Does PhaseOne replace statutory, lender or senior technical approval?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">No. PhaseOne helps teams organise evidence, manage assessment work and prepare report material. It does not grant permits, issue regulatory decisions or replace review by the competent authority, lender, client or appropriately qualified environmental professional.</p>
            </details>

            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-bold text-slate-900 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#26392c] [&::-webkit-details-marker]:hidden">
                Can we manage several assessments at the same time?
                <span aria-hidden="true" className="shrink-0 text-xl font-normal text-[#426b4b] group-open:hidden">+</span><span aria-hidden="true" className="hidden shrink-0 text-xl font-normal text-[#426b4b] group-open:inline">−</span>
              </summary>
              <p className="max-w-4xl pt-3 pr-8 text-sm leading-7 text-slate-600">Yes. Your organisation can create and maintain multiple site records and ESIA projects in its workspace. Each assessment keeps its own project information, evidence, citations and report records, rather than combining unrelated assignments into one file.</p>
            </details>
          </div>
        </div>
      </section>

      <section id="walkthrough" className="bg-[#203629] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-14 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">See PhaseOne in action</p><h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Explore a more organised assessment workflow.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">Create an organisation workspace or speak with us about onboarding, enterprise requirements and a guided walkthrough.</p></div>
          <div className="flex flex-wrap gap-3"><Link href="/signup" className="inline-flex min-h-12 shrink-0 items-center justify-center bg-white px-6 text-sm font-semibold text-[#203629] hover:bg-slate-100">Create an account</Link><Link href="/login" className="inline-flex min-h-12 shrink-0 items-center justify-center border border-white/50 px-6 text-sm font-semibold text-white hover:bg-white/10">Sign in</Link></div>
        </div>
      </section>
      <footer className="bg-[#17271d] text-white">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:px-16">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link href="/" className="text-lg font-bold tracking-tight text-white">PhaseOne</Link>
              <p className="mt-2 max-w-sm text-sm leading-6 text-white/70">Environmental assessment workspace for independent professionals and teams.</p>
            </div>
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/80">
              <a href="mailto:okanumegracious@gmail.com?subject=PhaseOne%20Privacy%20Policy%20Request" className="underline-offset-4 hover:text-white hover:underline">Privacy Policy</a>
              <a href="mailto:okanumegracious@gmail.com?subject=PhaseOne%20Terms%20of%20Service%20Request" className="underline-offset-4 hover:text-white hover:underline">Terms of Service</a>
              <a href="#security" className="underline-offset-4 hover:text-white hover:underline">Security</a>
              <a href="mailto:okanumegracious@gmail.com" className="underline-offset-4 hover:text-white hover:underline">Contact</a>
            </nav>
          </div>
          <div className="mt-8 border-t border-white/15 pt-5 text-xs leading-5 text-white/60">© 2026 PhaseOne. Built for environmental professionals by Gracious.</div>
        </div>
      </footer>
    </main>
  );
}
