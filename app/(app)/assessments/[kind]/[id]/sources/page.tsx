import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { addEvidenceCitation, updateCitationStatus, attachKnowledgeReferenceFromForm, detachKnowledgeReference } from "./actions";

const esiaSections = ["reportNarrative","remediationPlan","baselineData","stakeholderEngagement","impactRegister","esmp","regulatoryRegister","ifcAssessment"];
export default async function AssessmentSourcesPage({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if (kind !== "site" && kind !== "esia") notFound();
  const { orgId } = await requireSession();
  const assessment = kind === "site"
    ? await prisma.site.findFirst({ where: { id, orgId }, include: { photos: true, records: true, findings: true } })
    : await prisma.eSIAProject.findFirst({ where: { id, orgId }, include: { files: true } });
  if (!assessment) notFound();
  const [documents, citations, references] = await Promise.all([
    prisma.knowledgeDocument.findMany({ where: { orgId }, orderBy: { fileName: "asc" }, take: 200 }),
    prisma.evidenceCitation.findMany({ where: { orgId, ...(kind === "site" ? { siteId: id } : { esiaProjectId: id }) }, include: { verifiedBy: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.knowledgeReference.findMany({ where: kind === "site" ? { siteId: id, document: { orgId } } : { esiaProjectId: id, document: { orgId } }, include: { document: true }, orderBy: { selectedAt: "desc" } })
  ]);
  const sources = kind === "site"
    ? [
        ...((assessment as any).records.map((x: any) => ({ id:x.id, type:"SITE_RECORD", label:"Record: "+x.type+" · "+(x.source || "Source not specified"), url:x.url }))),
        ...((assessment as any).photos.map((x: any) => ({ id:x.id, type:"SITE_PHOTO", label:"Photo: "+x.station+" · "+(x.description || "No description"), url:x.url }))),
        ...((assessment as any).findings.map((x: any) => ({ id:x.id, type:"SITE_FINDING", label:"Finding: "+x.type+" · "+x.description.slice(0,100), url:null })))
      ]
    : [
        ...((assessment as any).files.map((x: any) => ({ id:x.id, type:"ESIA_FILE", label:"File: "+x.fileName+" · "+x.category, url:x.url }))),
        ...esiaSections.map(key => ({ id:key, type:"ESIA_SECTION", label:"Project workstream: "+key, url:null }))
      ];
  const citationAction = addEvidenceCitation.bind(null, kind, id);
  return <div className="max-w-5xl mx-auto space-y-7">
    <div><Link href={kind === "site" ? "/sites/"+id : "/esias/"+id} className="text-sm text-neutral-500 underline">← Back to assessment</Link><p className="text-sm text-emerald-800 font-semibold mt-4">Assessment evidence</p><h1 className="text-3xl font-semibold mt-1">Sources and citations</h1><p className="text-sm text-neutral-600 mt-2">Connect report claims to evidence in this assessment. Citations begin unverified and require a consultant to check the source.</p></div>
    <section className="bg-white border rounded-xl p-5">
      <h2 className="font-semibold">Add a source citation</h2>
      <form action={citationAction} className="grid gap-3 mt-4">
        <label className="text-sm">Report claim or statement<textarea name="claim" required minLength={5} maxLength={3000} rows={3} placeholder="Enter the exact statement that needs supporting evidence." className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <label className="text-sm">Supporting source<select name="sourceId" required className="block w-full border rounded px-3 py-2 mt-1 bg-white"><option value="">Choose a source</option>{sources.map(s=><option key={s.type+":"+s.id} value={s.type+"::"+s.id}>{s.label}</option>)}</select></label>
        <label className="text-sm">Relevant excerpt or page reference<textarea name="excerpt" maxLength={3000} rows={2} placeholder="Optional: page number, paragraph or exact excerpt." className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <p className="text-xs text-neutral-500">The source type is assigned by the assessment. The selected source is checked against this project before saving.</p>
        <button className="bg-neutral-900 text-white rounded px-4 py-2 text-sm w-fit">Save citation</button>
      </form>
      <p className="text-xs text-red-700 mt-3">Note: choose the correct source type before submitting. Use the project workstream option only as a pointer to editable project data, not as an external document.</p>
    </section>
    <section className="bg-white border rounded-xl p-5">
      <h2 className="font-semibold">Citation register ({citations.length})</h2>
      {citations.length ? <div className="divide-y mt-3">{citations.map(c=><div key={c.id} className="py-4"><p className="text-sm font-medium">{c.claim}</p><p className="text-xs text-neutral-500 mt-1">{c.sourceType.replaceAll("_"," ")} · Added {c.createdAt.toLocaleDateString("en-GB")}</p><a className="text-xs text-emerald-800 underline" href={"#source-"+c.sourceType+"-"+c.sourceId}>Open linked source record</a>{c.excerpt && <blockquote className="border-l-2 pl-3 mt-2 text-sm text-neutral-600">{c.excerpt}</blockquote>}<div className="flex flex-wrap gap-3 mt-3 items-center"><span className="text-xs font-semibold">{c.verificationStatus}{c.verifiedAt ? " · "+c.verifiedAt.toLocaleString("en-GB")+" · "+(c.verifiedBy?.name || "Consultant") : ""}</span><form action={updateCitationStatus.bind(null,c.id,kind,id,"VERIFIED")}><button className="text-xs text-emerald-800 underline">Mark verified</button></form><form action={updateCitationStatus.bind(null,c.id,kind,id,"REJECTED")}><button className="text-xs text-red-700 underline">Reject source</button></form><form action={updateCitationStatus.bind(null,c.id,kind,id,"UNVERIFIED")}><button className="text-xs underline">Reset</button></form></div></div>)}</div> : <p className="text-sm text-neutral-500 mt-3">No citations have been added to this assessment.</p>}
    </section>
    <section className="bg-white border rounded-xl p-5">
      <h2 className="font-semibold">Available assessment sources ({sources.length})</h2><div className="divide-y mt-3">{sources.map(source=><div key={source.type+":"+source.id} id={"source-"+source.type+"-"+source.id} className="py-3 flex flex-wrap justify-between gap-3"><p className="text-sm">{source.label}</p>{source.url && <a href={source.url} target="_blank" rel="noreferrer" className="text-xs text-emerald-800 underline">Open source file</a>}</div>)}</div>
    </section>
    <section className="bg-white border rounded-xl p-5">
      <div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-semibold">Selected knowledge references ({references.length})</h2><p className="text-xs text-neutral-500 mt-1">Choose materials from your organisation library for this assessment.</p></div><Link href="/library" className="text-sm text-emerald-800 underline">Manage library</Link></div>
      <form action={attachKnowledgeReferenceFromForm.bind(null,kind,id)} className="flex flex-wrap gap-2 mt-4"><select name="documentId" required className="border rounded px-3 py-2 text-sm bg-white flex-1"><option value="">Select an organisation reference</option>{documents.map(d=><option key={d.id} value={d.id}>{d.fileName} · {d.category}</option>)}</select><button className="bg-neutral-900 text-white rounded px-4 py-2 text-sm">Attach</button></form>
      {references.length>0 && <div className="divide-y mt-3">{references.map(ref=><div key={ref.id} className="py-3 flex justify-between gap-3"><div><a href={ref.document.url} target="_blank" rel="noreferrer" className="text-sm text-emerald-800 underline">{ref.document.fileName}</a><p className="text-xs text-neutral-500">{ref.document.category} · selected {ref.selectedAt.toLocaleDateString("en-GB")}</p></div><form action={detachKnowledgeReference.bind(null,ref.id,kind,id)}><button className="text-xs text-red-700">Remove</button></form></div>)}</div>}
    </section>
  </div>;
}
