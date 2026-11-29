import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { RECORD_TYPES } from "@/lib/stations";
import { addRecord,deleteRecord } from "./actions";
export default async function RecordsPage({params}:{params:Promise<{id:string}>}) {
 const {id}=await params; const {orgId}=await requireSession(); const site=await prisma.site.findFirst({where:{id,orgId},include:{records:{orderBy:{uploadedAt:"asc"}}}});
 if(!site) notFound();
 return <div><Link href={"/sites/"+id} className="text-xs text-neutral-500">← Site workspace</Link><h1 className="text-2xl font-semibold mt-2">Records & historical research</h1><p className="text-sm text-neutral-500 mb-6">{site.address}</p>
 <form action={addRecord.bind(null,id)} className="bg-white border rounded-lg p-6 mb-8 space-y-3"><h2 className="font-semibold">Add record</h2><div className="grid md:grid-cols-2 gap-3">
 <div><label className="block text-sm mb-1">Record type</label><select name="type" className="w-full border rounded px-3 py-2 text-sm">{RECORD_TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
 <div><label className="block text-sm mb-1">Source / document title</label><input name="source" className="w-full border rounded px-3 py-2 text-sm" placeholder="e.g. EDR Radius Report"/></div>
 <div><label className="block text-sm mb-1">Year</label><input name="year" type="number" min="1800" max="2200" className="w-full border rounded px-3 py-2 text-sm"/></div>
 <div><label className="block text-sm mb-1">Attachment (PDF or image, max 12MB)</label><input name="file" type="file" accept=".pdf,image/jpeg,image/png,image/webp" className="w-full text-sm"/></div></div>
 <div><label className="block text-sm mb-1">Notes</label><textarea name="notes" rows={2} className="w-full border rounded px-3 py-2 text-sm"/></div><button className="bg-neutral-900 text-white text-sm rounded px-4 py-2">Save record</button></form>
 <section className="bg-white border rounded-lg divide-y">{site.records.length===0?<p className="p-8 text-sm text-neutral-500">No records added yet.</p>:site.records.map(r=><div key={r.id} className="p-4 flex items-start justify-between gap-4"><div><p className="text-sm font-medium">{r.type}</p><p className="text-sm text-neutral-600">{r.source||"Untitled source"}{r.year?" · "+r.year:""}</p>{r.notes&&<p className="text-xs text-neutral-500 mt-1">{r.notes}</p>}{r.url&&<a href={r.url} target="_blank" rel="noreferrer" className="text-xs underline">Open attachment</a>}</div><form action={deleteRecord.bind(null,id,r.id)}><button className="text-xs text-red-600">Delete</button></form></div>)}</section></div>;
}
