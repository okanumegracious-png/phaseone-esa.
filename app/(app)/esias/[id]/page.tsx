import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { ESIA_DEFAULTS, ESIA_SECTIONS, ESIA_STAGES, ESIA_STATUS_LABEL } from "@/lib/esia";
import { ESIAWorkstreamEditor } from "@/components/ESIAWorkstreamEditor";
import { deleteESIAFile, saveESIAApprovalDetails, saveESIAReport, saveESIASection, updateESIAStage, uploadESIAFile } from "../actions";

export default async function ESIAProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { orgId } = await requireSession();
  const project = await prisma.eSIAProject.findFirst({
    where: { id, orgId },
    include: { reports: { orderBy: { version: "desc" }, take: 1 }, files: { orderBy: { createdAt: "desc" } } }
  });
  if (!project) notFound();

  const values: Record<string, unknown> = {
    reportNarrative: project.reportNarrative ?? ESIA_DEFAULTS.reportNarrative,
    remediationPlan: project.remediationPlan ?? ESIA_DEFAULTS.remediationPlan,
    baselineData: project.baselineData ?? ESIA_DEFAULTS.baselineData,
    stakeholderEngagement: project.stakeholderEngagement ?? ESIA_DEFAULTS.stakeholderEngagement,
    impactRegister: project.impactRegister ?? ESIA_DEFAULTS.impactRegister,
    esmp: project.esmp ?? ESIA_DEFAULTS.esmp,
    regulatoryRegister: project.regulatoryRegister ?? ESIA_DEFAULTS.regulatoryRegister,
    ifcAssessment: project.ifcAssessment ?? ESIA_DEFAULTS.ifcAssessment
  };
  const currentStageIndex = Math.max(0, ESIA_STAGES.findIndex(([key]) => key === project.stage));
  const assessmentProgress = Math.round((currentStageIndex / Math.max(1, ESIA_STAGES.length - 1)) * 100);
  const currentStage = ESIA_STAGES[currentStageIndex]?.[1] || project.stage;
  const count = (value: unknown) => Array.isArray(value) ? value.length : 0;

  return <div className="space-y-7">
    <div id="project-details" className="scroll-mt-24"><Link href="/esias" className="text-xs text-neutral-500 hover:text-neutral-900">← ESIA workspace</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-emerald-700 font-semibold">{project.sector} · {project.assessmentType}</p><h1 className="text-2xl md:text-3xl font-semibold tracking-tight mt-1">{project.title}</h1><p className="text-sm text-neutral-500 mt-2">{project.proponent} · {project.projectLocation}, {project.state}{project.lga ? " · " + project.lga : ""}</p></div><div className="flex gap-2"><Link href={"/assessments/esia/"+id+"/sources"} className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-50">Sources & citations</Link><Link href={"/esias/" + id + "/report"} className="rounded-lg border px-3 py-2 text-sm hover:bg-neutral-50">Report assembly</Link><form action={saveESIAReport.bind(null,id)}><button className="rounded-lg bg-emerald-800 text-white px-3 py-2 text-sm hover:bg-emerald-900">Save report snapshot</button></form></div></div>
    </div>

    <section aria-labelledby="esia-progress-heading" className="rounded-xl bg-white p-5">
      <div className="flex items-end justify-between gap-3 mb-3"><div><h2 id="esia-progress-heading" className="font-semibold">Assessment progress</h2><p className="text-sm text-neutral-500 mt-1">Current stage: {currentStage}</p></div><p className="text-2xl font-bold tabular-nums">{assessmentProgress}%</p></div>
      <div role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={assessmentProgress} className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100"><div className="h-full rounded-full bg-emerald-700" style={{width: assessmentProgress + "%"}} /></div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500"><span>{currentStageIndex + 1} of {ESIA_STAGES.length} stages reached</span><span>Progress follows the saved workflow stage</span></div>
    </section>

    <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <Info label="Project proponent" value={project.proponent}/>
      <Info label="Project location" value={project.projectLocation + ", " + project.state}/>
      <Info label="Lender / DFI" value={project.lender || "Not specified"}/>
      <Info label="Financing framework" value={project.financingFramework || "To be confirmed"}/>
    </section>

    <section className="rounded-xl border bg-white p-5">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4"><div><h2 className="font-semibold">Assessment workflow</h2><p className="text-xs text-neutral-500 mt-1">Track the project’s current stage and internal review status.</p></div><span className="rounded-full bg-emerald-50 text-emerald-800 px-3 py-1 text-xs font-medium">{ESIA_STATUS_LABEL[project.status]}</span></div>
      <div className="flex flex-wrap gap-1.5 mb-5">{ESIA_STAGES.map(([key,label],i)=><span key={key} className={"text-[10px] rounded-full px-2.5 py-1 " +(key===project.stage?"bg-emerald-800 text-white":i<ESIA_STAGES.findIndex(([stage])=>stage===project.stage)?"bg-emerald-50 text-emerald-800":"bg-neutral-100 text-neutral-500")}>{i+1}. {label}</span>)}</div>
      <form action={updateESIAStage.bind(null,id)} className="grid md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
        <label className="block"><span className="block text-xs font-medium mb-1">Current stage</span><select name="stage" defaultValue={project.stage} className="w-full border rounded-lg px-3 py-2 text-sm bg-white">{ESIA_STAGES.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label className="block"><span className="block text-xs font-medium mb-1">Project status</span><select name="status" defaultValue={project.status} className="w-full border rounded-lg px-3 py-2 text-sm bg-white">{Object.entries(ESIA_STATUS_LABEL).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <button className="rounded-lg border px-4 py-2 text-sm hover:bg-neutral-50">Update workflow</button>
      </form>
    </section>

    <section className="rounded-xl border bg-white p-5"><h2 className="font-semibold">Regulatory decision record</h2><p className="text-xs text-neutral-500 mt-1 mb-4">Capture the authority decision only when an official written decision or certificate has been received. This does not create or imply approval.</p><form action={saveESIAApprovalDetails.bind(null,id)} className="grid md:grid-cols-2 gap-3"><Field label="Issuing authority" name="authority" value={project.approvalAuthority || ""}/><Field label="Decision / certificate reference" name="reference" value={project.approvalReference || ""}/><Field label="Decision date" name="date" type="date" value={project.approvalDate ? project.approvalDate.toISOString().slice(0,10) : ""}/><label className="block md:col-span-2"><span className="block text-xs font-medium mb-1">Conditions and obligations</span><textarea name="conditions" rows={3} defaultValue={project.approvalConditions || ""} className="w-full border rounded-lg px-3 py-2 text-sm"/></label><div className="md:col-span-2 flex justify-end"><button className="rounded-lg border px-4 py-2 text-sm">Save decision record</button></div></form></section>

    <section className="rounded-xl border bg-white p-5">
      <div className="flex flex-wrap justify-between items-start gap-3 mb-4"><div><h2 className="font-semibold">Project evidence library</h2><p className="text-xs text-neutral-500 mt-1">Upload baseline reports, laboratory results, GIS maps, consultation records, permits and supporting studies to private organisation-scoped storage.</p></div><span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs">{project.files.length} files</span></div>
      <form action={uploadESIAFile.bind(null,id)} className="grid md:grid-cols-[1fr_1fr_1.2fr_auto] gap-3 items-end border-b pb-5 mb-4">
        <label className="block"><span className="block text-xs font-medium mb-1">Document category</span><select name="category" className="w-full border rounded-lg px-3 py-2 text-xs bg-white">{["Baseline survey","Laboratory result","GIS / mapping","Stakeholder consultation","Permit / approval","Project design","Biodiversity study","Social study","Health & safety","Land / livelihood","Other"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="block"><span className="block text-xs font-medium mb-1">File</span><input name="file" type="file" accept=".pdf,image/jpeg,image/png,image/webp,image/heic" required className="w-full text-xs"/></label>
        <label className="block"><span className="block text-xs font-medium mb-1">Notes (optional)</span><input name="notes" maxLength={2000} className="w-full border rounded-lg px-3 py-2 text-xs" placeholder="Source, survey date, sample ID…"/></label>
        <button className="rounded-lg bg-emerald-800 text-white px-4 py-2 text-xs font-medium">Upload evidence</button>
      </form>
      {project.files.length===0?<p className="text-sm text-neutral-400">No evidence documents uploaded yet.</p>:<div className="divide-y">{project.files.map(file=><div key={file.id} className="py-3 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><a href={file.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-emerald-800 underline break-all">{file.fileName}</a><p className="text-xs text-neutral-500 mt-1">{file.category} · {(file.sizeBytes/1024/1024).toFixed(2)} MB · {file.createdAt.toLocaleDateString("en-GB")}{file.notes?" · "+file.notes:""}</p></div><form action={deleteESIAFile.bind(null,id,file.id)}><button className="text-xs text-red-600 hover:underline">Delete</button></form></div>)}</div>}
      <p className="text-[11px] text-neutral-400 mt-3">PDF and image files up to 12 MB each. Files are private and require an authenticated member of this organisation to open.</p>
    </section>

    <section id="assessment" className="scroll-mt-24"><div className="flex flex-wrap justify-between items-end gap-2 mb-3"><div><h2 className="text-lg font-semibold">Technical workstreams</h2><p className="text-xs text-neutral-500 mt-1">Edit each register as the assessment progresses. Each section is saved independently.</p></div><p className="text-xs text-neutral-500">Last updated {project.updatedAt.toLocaleString("en-GB")}</p></div>
      <div className="grid gap-4">{ESIA_SECTIONS.map(section=><details key={section.key} className="phaseone-accordion group rounded-xl border bg-white" open={section.key==="regulatoryRegister" || section.key==="ifcAssessment"}>
        <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4"><div><h3 className="font-semibold text-sm">{section.title}</h3><p className="text-xs text-neutral-500 mt-1">{section.hint}</p></div><div className="flex items-center gap-3 shrink-0"><span className="text-xs text-neutral-500">{count(values[section.key])} {section.shape==="array"?"entries":"section"}</span><span className="text-neutral-400 group-open:rotate-180 transition-transform">⌄</span></div></summary>
        <div className="border-t px-5 py-4"><ESIAWorkstreamEditor initialValue={values[section.key]} sectionKey={section.key} action={saveESIASection.bind(null,id,section.key)}/></div>
      </details>)}</div>
    </section>

    <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950"><strong>Professional and regulatory review required.</strong> This workspace organises evidence and report content; it does not determine statutory screening category, certify regulatory compliance or replace FMEnv decisions, NESREA permits, lender appraisal, specialist studies or qualified consultant sign-off. Confirm all current requirements and project-specific applicability before submission.</section>
    <section className="rounded-xl border bg-white p-5"><h2 className="font-semibold text-sm">Reference framework</h2><p className="text-xs text-neutral-500 mt-1 mb-3">Use current official instruments and the applicable lender framework. These references are guidance links, not a legal applicability determination.</p><div className="flex flex-wrap gap-x-5 gap-y-2 text-xs"><a className="text-emerald-800 underline" href="https://ead.gov.ng/environmental-impact-assessment-division/" target="_blank" rel="noreferrer">FMEnv Environmental Assessment Department ↗</a><a className="text-emerald-800 underline" href="https://nesrea.gov.ng/wp-content/uploads/2025/09/EIA-ACT.pdf" target="_blank" rel="noreferrer">EIA Act (Cap. E12) ↗</a><a className="text-emerald-800 underline" href="https://nesrea.gov.ng/laws-regulations/" target="_blank" rel="noreferrer">NESREA laws & regulations ↗</a><a className="text-emerald-800 underline" href="https://nesrea.gov.ng/permits/" target="_blank" rel="noreferrer">NESREA permits ↗</a><a className="text-emerald-800 underline" href="https://www.ifc.org/en/insights-reports/2012/ifc-performance-standards" target="_blank" rel="noreferrer">IFC Performance Standards ↗</a></div><p className="text-[11px] text-neutral-500 mt-3">FMEnv Environmental Assessment Department administers the federal EIA process. NESREA’s environmental regulations and permits are complementary and activity-specific; they are not substitutes for EIA review or approval.</p></section>
    <p className="text-xs text-neutral-400">Report snapshots saved: {project.reports.length ? "Latest version " + project.reports[0].version : "None yet"}</p>
  </div>;
}
function Field({label,name,value,type="text"}:{label:string;name:string;value:string;type?:string}) { return <label className="block"><span className="block text-xs font-medium mb-1">{label}</span><input name={name} type={type} defaultValue={value} className="w-full border rounded-lg px-3 py-2 text-sm"/></label>; }
function Info({label,value}:{label:string;value:string}) { return <div className="rounded-xl border bg-white p-4 min-w-0"><p className="text-[11px] uppercase tracking-wide text-neutral-500">{label}</p><p className="text-sm font-medium mt-1 break-words">{value}</p></div>; }
