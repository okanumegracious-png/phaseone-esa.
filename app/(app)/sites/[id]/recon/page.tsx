import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { PHOTO_STATIONS } from "@/lib/stations";
import { GeoFields } from "@/components/GeoFields";
import { addPhoto,deletePhoto,completeRecon } from "./actions";
export default async function ReconPage({params}:{params:Promise<{id:string}>}) {
 const {id}=await params; const {orgId}=await requireSession();
 const site=await prisma.site.findFirst({where:{id,orgId},include:{photos:{orderBy:[{order:"asc"},{takenAt:"asc"}]},recon:true}});
 if(!site) notFound();
 return <div><h1 className="text-2xl font-semibold">Site reconnaissance</h1><p className="text-sm text-neutral-500 mb-6">{site.address}</p>
 <section className="bg-white border rounded-lg p-6 mb-8 no-print"><h2 className="font-semibold mb-4">Add photograph</h2><form action={addPhoto.bind(null,site.id)} className="space-y-3">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1">Station</label><select name="station" className="w-full border rounded px-3 py-2 text-sm bg-white">{PHOTO_STATIONS.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
 <div><label className="block text-sm font-medium mb-1">Photo</label><input name="photo" type="file" accept="image/*" capture="environment" required className="w-full text-sm"/></div></div>
 <div><label className="block text-sm font-medium mb-1">Description</label><input name="description" className="w-full border rounded px-3 py-2 text-sm"/></div><GeoFields/><button className="bg-neutral-900 text-white text-sm rounded px-4 py-2">Upload photo</button></form></section>
 <section><div className="flex items-center justify-between mb-3"><h2 className="font-semibold">Photo log ({site.photos.length})</h2>{site.photos.length>0&&<form action={completeRecon.bind(null,site.id)}><button className="text-sm border rounded px-3 py-1.5">{site.recon?.completedAt?"Recon complete ✓":"Mark recon complete"}</button></form>}</div>
 {site.photos.length===0?<p className="text-sm text-neutral-500">No photographs yet.</p>:<div className="grid grid-cols-2 md:grid-cols-4 gap-4">{site.photos.map((p,i)=><figure key={p.id} className="bg-white border rounded-lg overflow-hidden"><img src={p.url} alt={p.station} className="w-full h-40 object-cover"/><figcaption className="p-3 text-xs"><p className="font-medium">Photo {i+1} — {p.station}</p>{p.description&&<p className="text-neutral-500 mt-1">{p.description}</p>}{p.lat!=null&&p.lng!=null&&<p className="text-neutral-400 mt-1">{p.lat.toFixed(5)}, {p.lng.toFixed(5)}</p>}<form action={deletePhoto.bind(null,site.id,p.id)} className="mt-2 no-print"><button className="text-red-600 hover:underline">Remove</button></form></figcaption></figure>)}</div>}</section></div>;
}
