import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { PrintButton } from "@/components/PrintButton";
import { ESIA_STAGES, ESIA_STATUS_LABEL } from "@/lib/esia";
import { ESIAJsonView } from "@/components/ESIAJsonView";
import { saveESIAReport } from "../../actions";

export default async function ESIAReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { orgId } = await requireSession();
  const project = await prisma.eSIAProject.findFirst({ where: { id, orgId }, include: { org: true, files: { orderBy: { createdAt: "asc" } }, citations: { include: { verifiedBy: { select: { name: true } } }, orderBy: { createdAt: "asc" } }, knowledgeReferences: { include: { document: true }, orderBy: { selectedAt: "asc" } } } });
  if (!project) notFound();
  const template = await prisma.reportTemplate.findFirst({ where: { orgId: project.orgId, isDefault: true } });
  const latest = await prisma.eSIAReport.findFirst({ where: { projectId: id }, orderBy: { version: "desc" } });
  const snapshot = (latest?.snapshot ?? {
    project: {
      title: project.title, proponent: project.proponent, sector: project.sector, assessmentType: project.assessmentType,
      projectDescription: project.projectDescription, projectLocation: project.projectLocation, state: project.state,
      lga: project.lga, coordinates: project.coordinates, projectPhase: project.projectPhase, projectCategory: project.projectCategory, approvalAuthority: project.approvalAuthority, approvalReference: project.approvalReference, approvalDate: project.approvalDate, approvalConditions: project.approvalConditions,
      lender: project.lender, financingFramework: project.financingFramework, consultantLead: project.consultantLead,
      stage: project.stage, status: project.status
    },
    organisation: { name: project.org.name },
    framework: {
      nigeria: "Environmental Impact Assessment Act No. 86 of 1992 (Cap. E12) and applicable EIA Procedures and Charges Regulations, S.I. No. 109 of 2021. The Federal Ministry of Environment Environmental Assessment Department administers the federal EIA process.",
      nesrea: "NESREA National Environmental Regulations and permits are complementary, activity-specific obligations. They do not replace FMEnv EIA screening, review or approval.",
      lender: project.financingFramework || "Confirm applicable lender environmental and social framework",
      ifc: "IFC Performance Standards (2012) — applicability and lender adoption to be confirmed"
    },
    reportNarrative: project.reportNarrative, remediationPlan: project.remediationPlan,
    baselineData: project.baselineData, stakeholderEngagement: project.stakeholderEngagement,
    impactRegister: project.impactRegister, esmp: project.esmp,
    regulatoryRegister: project.regulatoryRegister, ifcAssessment: project.ifcAssessment, documents: project.files.map(file => ({fileName:file.fileName,category:file.category,mimeType:file.mimeType,sizeBytes:file.sizeBytes,url:file.url,notes:file.notes,uploadedAt:file.createdAt.toISOString()})),
    citations: project.citations.map(c => ({claim:c.claim,sourceType:c.sourceType,sourceId:c.sourceId,excerpt:c.excerpt,verificationStatus:c.verificationStatus,verifiedAt:c.verifiedAt?.toISOString()??null,verifiedBy:c.verifiedBy?.name??null})),
    knowledgeReferences: project.knowledgeReferences.map(r => ({fileName:r.document.fileName,category:r.document.category,url:r.document.url,description:r.document.description}))
  }) as Record<string, unknown>;
  const p = (snapshot.project || {}) as Record<string, unknown>;
  const stage = ESIA_STAGES.find(([key]) => key === p.stage)?.[1] || String(p.stage || "Not set");
  const org = (snapshot.organisation || {}) as Record<string, unknown>;
  const sections: [string,string][] = [
    ["framework","Applicable Nigerian and lender framework"],
    ["reportNarrative","Executive summary, alternatives and assessment approach"],
    ["baselineData","Environmental and social baseline"],
    ["stakeholderEngagement","Stakeholder engagement and disclosure"],
    ["impactRegister","Impact identification and evaluation"],
    ["esmp","Environmental and social management plan"],
    ["remediationPlan","Contamination remediation and closure plan (where applicable)"],
    ["regulatoryRegister","Nigeria regulatory obligations and permits"],
    ["ifcAssessment","Lender environmental and social standards assessment"]
  ];
  const date = latest?.createdAt ?? new Date();

  return <div className="max-w-4xl mx-auto">
    <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-5"><div><Link href={"/esias/"+id} className="text-xs text-neutral-500 hover:text-neutral-900">← Project workspace</Link><h1 className="text-2xl font-semibold mt-2">ESIA report assembly</h1><p className="text-xs text-neutral-500 mt-1">{latest ? "Saved snapshot v"+latest.version+" · "+date.toLocaleString("en-GB") : "Live preview · no saved snapshot yet"}</p></div><div className="flex gap-2"><form action={saveESIAReport.bind(null,id)}><button className="rounded-lg bg-emerald-800 text-white px-3 py-2 text-sm">Save new version</button></form><PrintButton/></div></div>
    <article className="bg-white border rounded-xl p-7 md:p-10 print-page">{template?.logoUrl && <img src={template.logoUrl} alt="Organisation logo" className="max-h-16 max-w-48 object-contain mb-4"/>}{template?.headerText && <p className="text-xs text-neutral-600 mb-4">{template.headerText}</p>}
      <header className="min-h-[65vh] flex flex-col justify-between border-b pb-8 mb-8">
        <div><p className="text-xs uppercase tracking-[0.2em] text-emerald-800 font-semibold">{String(p.assessmentType || "Environmental and Social Assessment")}</p><h2 className="text-3xl md:text-4xl font-semibold leading-tight mt-5">{String(p.title || project.title)}</h2><p className="text-lg text-neutral-600 mt-4">{String(p.projectLocation || project.projectLocation)}, {String(p.state || project.state)}</p></div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm border-t pt-5"><Meta label="Project proponent" value={p.proponent}/><Meta label="Sector" value={p.sector}/><Meta label="Prepared for" value={org.name}/><Meta label="Lender / DFI" value={p.lender}/><Meta label="Financing framework" value={p.financingFramework}/><Meta label="Assessment stage" value={stage}/><Meta label="Consultant lead" value={p.consultantLead}/><Meta label="Decision authority" value={p.approvalAuthority}/><Meta label="Decision reference" value={p.approvalReference}/><Meta label="Decision date" value={p.approvalDate ? new Date(String(p.approvalDate)).toLocaleDateString("en-GB") : null}/><Meta label="Snapshot date" value={date.toLocaleDateString("en-GB")}/></div>
        <p className="text-xs text-neutral-400 mt-8">WORKING DRAFT · SUBJECT TO TECHNICAL, CLIENT, REGULATORY AND LENDER REVIEW</p>
      </header>
      <section className="mb-8"><h3 className="text-xl font-semibold mb-3">1. Project description</h3><p className="text-sm leading-7 whitespace-pre-wrap">{String(p.projectDescription || "Project description not yet provided.")}</p><div className="grid sm:grid-cols-2 gap-4 mt-5 text-sm"><Meta label="Project phase" value={p.projectPhase}/><Meta label="FMEnv screening category" value={p.projectCategory}/><Meta label="State / LGA" value={String(p.state || "") + (p.lga ? " / " + String(p.lga) : "")}/><Meta label="Coordinates / corridor" value={p.coordinates}/></div></section>
      {sections.map(([key,title],i)=><section key={key} className="mb-8 break-inside-avoid"><h3 className="text-xl font-semibold mb-3">{i+2}. {title}</h3><ESIAJsonView value={snapshot[key]}/></section>)}
      <section className="mb-8"><h3 className="text-xl font-semibold mb-3">8. Supporting documents and appendices</h3>{Array.isArray(snapshot.documents) && snapshot.documents.length ? <div className="space-y-2">{(snapshot.documents as Record<string,unknown>[]).map((file,i)=><div key={i} className="border-b pb-2 text-sm"><p className="font-medium">{String(file.fileName || "Supporting document")}</p><p className="text-xs text-neutral-500">{String(file.category || "Other")} · {file.sizeBytes ? (Number(file.sizeBytes)/1024/1024).toFixed(2)+" MB" : ""}</p>{file.notes ? <p className="text-xs text-neutral-600 mt-1">{String(file.notes)}</p> : null}<a href={String(file.url || "#")} className="no-print text-xs text-emerald-800 underline" target="_blank" rel="noreferrer">Open private source file ↗</a></div>)}</div> : <p className="text-sm text-neutral-400">No supporting documents have been attached.</p>}</section>
      <section className="mb-8"><h3 className="text-xl font-semibold mb-3">Regulatory decision and conditions</h3><ESIAJsonView value={{authority:p.approvalAuthority,reference:p.approvalReference,date:p.approvalDate,conditions:p.approvalConditions}}/></section>
      <section className="mb-8"><h3 className="text-xl font-semibold mb-3">Evidence citations</h3>{Array.isArray(snapshot.citations) && snapshot.citations.length ? <div className="space-y-3">{(snapshot.citations as Record<string,unknown>[]).map((citation,i)=><div key={i} className="border-b pb-3"><p className="text-sm font-medium">[{i+1}] {String(citation.claim || "")}</p><p className="text-xs text-neutral-500 mt-1">{String(citation.sourceType || "").replaceAll("_"," ")} · {String(citation.verificationStatus || "UNVERIFIED")}{citation.verifiedAt ? " · verified "+new Date(String(citation.verifiedAt)).toLocaleDateString("en-GB")+" by "+String(citation.verifiedBy || "Consultant") : ""}</p><a className="no-print text-xs text-emerald-800 underline" href={"/assessments/esia/"+id+"/sources#source-"+String(citation.sourceType)+"-"+String(citation.sourceId)}>Open linked source</a>{citation.excerpt ? <p className="text-sm text-neutral-600 mt-2">{String(citation.excerpt)}</p> : null}</div>)}</div> : <p className="text-sm text-neutral-400">No source citations were saved with this report version.</p>}</section>
      <section className="mb-8"><h3 className="text-xl font-semibold mb-3">Selected knowledge references</h3>{Array.isArray(snapshot.knowledgeReferences) && snapshot.knowledgeReferences.length ? <ul className="list-disc pl-5 text-sm space-y-1">{(snapshot.knowledgeReferences as Record<string,unknown>[]).map((reference,i)=><li key={i}>{String(reference.fileName || "Reference")} · {String(reference.category || "")}</li>)}</ul> : <p className="text-sm text-neutral-400">No organisation knowledge references selected for this report version.</p>}</section>
      <section className="border-t pt-5 mt-10"><h3 className="font-semibold mb-2">Assessment status and limitations</h3><p className="text-xs leading-6 text-neutral-600">Current internal workflow status: {ESIA_STATUS_LABEL[String(p.status)] || String(p.status || "Not set")}. This compiled draft is a project documentation aid. It is not an EIA approval, environmental permit, lender no-objection, certificate or legal opinion. Screening category, applicable legislation, permit requirements, impact significance, IFC Performance Standard applicability and adequacy of mitigation must be confirmed by qualified specialists and the relevant authorities / financier.</p></section>
      <footer className="mt-8 pt-4 border-t text-[11px] text-neutral-400">{template?.footerText || (String(org.name || project.org.name) + " · ESIA working document · Version " + (latest?.version ?? "Preview"))}</footer>
    </article>
  </div>;
}
function Meta({label,value}:{label:string;value:unknown}) { return <div><p className="text-[10px] uppercase tracking-wide text-neutral-500">{label}</p><p className="font-medium mt-1 break-words">{value === null || value === undefined || value === "" ? "Not specified" : String(value)}</p></div>; }
