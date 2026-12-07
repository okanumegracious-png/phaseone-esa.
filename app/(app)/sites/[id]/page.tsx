import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { buildExhibitIndex } from "@/lib/exhibits";
import { createFinding, deleteFinding, saveQuestionnaire } from "./actions";

export default async function SitePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { orgId } = await requireSession();
  const site = await prisma.site.findFirst({
    where: { id, orgId },
    include: {
      photos: { orderBy: [{ order: "asc" }, { takenAt: "asc" }] },
      records: true,
      findings: { orderBy: { createdAt: "desc" } },
      questionnaire: true,
      reports: { orderBy: { version: "desc" } },
    },
  });
  if (!site) notFound();
  const index = buildExhibitIndex(site.photos, site.records);
  const questionnaireAnswers = site.questionnaire?.answers
    ? JSON.stringify(site.questionnaire.answers, null, 2)
    : JSON.stringify({ siteVisit: "", historicalUse: "", hazardousMaterials: "", undergroundStorageTanks: "", additionalNotes: "" }, null, 2);

  return <div>
    <div className="mb-6">
      <Link href="/sites" className="text-xs text-neutral-500">← Sites</Link>
      <h1 className="text-2xl font-semibold mt-2">{site.address}</h1><Link href={"/assessments/site/"+site.id+"/sources"} className="inline-block text-sm text-emerald-800 underline mt-2">Manage sources, citations and selected references</Link>
      <p className="text-sm text-neutral-500">{site.client} · {site.propertyType} · {site.transactionType}{site.lender ? " · Lender: " + site.lender : ""}</p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <Card title="Reconnaissance" value={site.photos.length + " photos"}><Link href={"/sites/" + site.id + "/recon"} className="text-sm underline">Open capture</Link></Card>
      <Card title="Records" value={site.records.length + " uploaded"}><Link href={"/sites/" + site.id + "/records"} className="text-sm underline">Manage records</Link></Card>
      <Card title="Report" value={site.reports.length ? "v" + site.reports[0].version : "Not drafted"}><Link href={"/sites/" + site.id + "/report"} className="text-sm underline">Open report draft</Link></Card>
    </div>

    <section className="bg-white border rounded-lg p-6 mb-6">
      <h2 className="font-semibold mb-1">Environmental findings</h2>
      <p className="text-xs text-neutral-500 mb-4">Record recognised environmental conditions and link supporting site photographs.</p>
      <form action={createFinding.bind(null, site.id)} className="grid gap-3 md:grid-cols-2 mb-6">
        <input name="type" required minLength={2} maxLength={100} placeholder="Finding type (e.g. REC, HREC, CREC)" className="border rounded px-3 py-2 text-sm" />
        <select name="severity" className="border rounded px-3 py-2 text-sm bg-white"><option value="LOW">Low severity</option><option value="MEDIUM">Medium severity</option><option value="HIGH">High severity</option></select>
        <textarea name="description" required minLength={5} maxLength={5000} placeholder="Describe the observation, evidence and environmental concern" className="border rounded px-3 py-2 text-sm md:col-span-2" rows={3} />
        <select name="photoId" className="border rounded px-3 py-2 text-sm bg-white md:col-span-2"><option value="">No linked photograph</option>{site.photos.map(p => <option key={p.id} value={p.id}>{p.station} — {p.description || p.id.slice(0, 8)}</option>)}</select>
        <button className="bg-neutral-900 text-white text-sm rounded px-4 py-2 w-fit">Save finding</button>
      </form>
      {site.findings.length === 0 ? <p className="text-sm text-neutral-500">No findings recorded yet.</p> : <div className="divide-y">{site.findings.map(f => <div key={f.id} className="py-3 flex justify-between gap-4"><div><p className="text-sm font-medium">{f.type} <span className="text-xs text-neutral-500">· {f.severity}</span></p><p className="text-sm text-neutral-600 whitespace-pre-wrap">{f.description}</p>{f.photoId && <p className="text-xs text-neutral-400 mt-1">Photo linked: {site.photos.find(p => p.id === f.photoId)?.station || "Photograph"}</p>}</div><form action={deleteFinding.bind(null, site.id, f.id)}><button className="text-xs text-red-600">Delete</button></form></div>)}</div>}
    </section>

    <section className="bg-white border rounded-lg p-6 mb-6">
      <h2 className="font-semibold mb-1">Environmental questionnaire</h2>
      <p className="text-xs text-neutral-500 mb-4">Save questionnaire recipient and responses as structured JSON for this site.</p>
      <form action={saveQuestionnaire.bind(null, site.id)} className="space-y-3">
        <div><label className="block text-sm mb-1">Sent to (optional email)</label><input name="sentTo" type="email" defaultValue={site.questionnaire?.sentTo || ""} className="w-full border rounded px-3 py-2 text-sm" /></div>
        <div><label className="block text-sm mb-1">Questionnaire answers (JSON object)</label><textarea name="answers" required rows={8} defaultValue={questionnaireAnswers} className="w-full border rounded px-3 py-2 text-sm font-mono" /></div>
        <div><label className="block text-sm mb-1">Completion status</label><select name="completed" defaultValue={site.questionnaire?.completedAt ? "yes" : "no"} className="border rounded px-3 py-2 text-sm bg-white"><option value="no">In progress</option><option value="yes">Completed</option></select></div>
        <button className="bg-neutral-900 text-white text-sm rounded px-4 py-2">Save questionnaire</button>
        {site.questionnaire?.completedAt && <p className="text-xs text-green-700">Completed {site.questionnaire.completedAt.toLocaleString()}</p>}
      </form>
    </section>

    <section className="bg-white border rounded-lg p-6">
      <h2 className="font-semibold mb-3">Exhibit index (live preview)</h2>
      <p className="text-xs text-neutral-500 mb-4">Auto-generated from uploads. {index.photos.length} photographs, {index.appendices.length} appendices.</p>
      {index.photos.length > 0 && <div className="mb-4"><p className="text-sm font-medium mb-1">Photographs</p><ol className="text-sm text-neutral-600 space-y-0.5">{index.photos.slice(0, 8).map(p => <li key={p.id}>Photo {p.n} — {p.station}</li>)}{index.photos.length > 8 && <li>… {index.photos.length - 8} more</li>}</ol></div>}
      {index.appendices.length > 0 && <div><p className="text-sm font-medium mb-1">Appendices</p><ul className="text-sm text-neutral-600 space-y-0.5">{index.appendices.map(a => <li key={a.letter}>Appendix {a.letter}: {a.title} ({a.items.length})</li>)}</ul></div>}
    </section>
  </div>;
}

function Card({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return <div className="bg-white border rounded-lg p-5"><p className="text-xs uppercase tracking-wide text-neutral-500">{title}</p><p className="text-lg font-semibold mb-2">{value}</p>{children}</div>;
}
