import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { uploadKnowledgeDocument, deleteKnowledgeDocument } from "./actions";

export default async function KnowledgeLibraryPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { orgId } = await requireSession();
  const params = await searchParams;
  const q = (params.q || "").trim().slice(0, 100);
  const category = params.category || "";
  const docs = await prisma.knowledgeDocument.findMany({
    where: { orgId, ...(category ? { category } : {}), ...(q ? { OR: [{ fileName: { contains: q, mode: "insensitive" as const } }, { description: { contains: q, mode: "insensitive" as const } }, { tags: { has: q } }] } : {}) },
    include: { _count: { select: { references: true } } }, orderBy: { createdAt: "desc" }, take: 100
  });
  return <div className="max-w-5xl mx-auto space-y-7">
    <div><p className="text-sm text-emerald-800 font-semibold">Organisation workspace</p><h1 className="text-3xl font-semibold mt-1">Knowledge library</h1><p className="text-sm text-neutral-600 mt-2 max-w-2xl">A private collection of previous reports, regulatory guidance and technical references. Search the document metadata and attach selected references to assessments.</p></div>
    <section className="bg-white rounded-xl border p-5">
      <h2 className="font-semibold mb-1">Add a reference</h2><p className="text-xs text-neutral-500 mb-4">PDF and image files up to 12 MB. Files remain private to this organisation.</p>
      <form action={uploadKnowledgeDocument} className="grid md:grid-cols-2 gap-3">
        <label className="text-sm">Document<input required type="file" name="file" accept=".pdf,image/jpeg,image/png,image/webp,image/heic" className="block mt-1 w-full text-sm"/></label>
        <label className="text-sm">Category<select name="category" className="block mt-1 w-full border rounded px-3 py-2 bg-white"><option>Previous report</option><option>Regulatory guidance</option><option>Baseline study</option><option>Technical reference</option><option>Other</option></select></label>
        <label className="text-sm">Description<input name="description" maxLength={2000} placeholder="What does this document contain?" className="block mt-1 w-full border rounded px-3 py-2"/></label>
        <label className="text-sm">Search tags<input name="tags" placeholder="e.g. wetlands, Rivers State, biodiversity" className="block mt-1 w-full border rounded px-3 py-2"/></label>
        <div className="md:col-span-2"><button className="bg-neutral-900 text-white rounded px-4 py-2 text-sm">Add to library</button></div>
      </form>
    </section>
    <section className="space-y-3">
      <form className="flex flex-wrap gap-2"><input name="q" defaultValue={q} placeholder="Search title, description or tag" className="border rounded px-3 py-2 text-sm flex-1 min-w-48"/><select name="category" defaultValue={category} className="border rounded px-3 py-2 text-sm bg-white"><option value="">All categories</option><option>Previous report</option><option>Regulatory guidance</option><option>Baseline study</option><option>Technical reference</option><option>Other</option></select><button className="border rounded px-4 py-2 text-sm">Search</button></form>
      <div className="bg-white rounded-xl border divide-y">
        {docs.length ? docs.map(doc=><div key={doc.id} className="p-4 flex flex-wrap justify-between gap-3"><div className="min-w-0"><a href={doc.url} target="_blank" rel="noreferrer" className="font-semibold text-sm text-emerald-800 underline break-all">{doc.fileName}</a><p className="text-xs text-neutral-500 mt-1">{doc.category} · {(doc.sizeBytes/1024/1024).toFixed(2)} MB · {doc.createdAt.toLocaleDateString("en-GB")} · Referenced in {doc._count.references} assessments</p>{doc.description && <p className="text-sm text-neutral-600 mt-2">{doc.description}</p>}{doc.tags.length>0 && <p className="text-xs text-neutral-500 mt-1">{doc.tags.join(" · ")}</p>}</div><form action={deleteKnowledgeDocument.bind(null,doc.id)}><button className="text-xs text-red-700">Delete</button></form></div>) : <p className="p-6 text-sm text-neutral-500">No matching references yet. Add your first document above.</p>}
      </div>
      <p className="text-xs text-neutral-500">Current search covers document metadata and tags. Full-text PDF indexing and semantic search are not enabled yet.</p>
    </section>
  </div>;
}
