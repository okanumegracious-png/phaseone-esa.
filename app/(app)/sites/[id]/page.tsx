import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { buildExhibitIndex } from "@/lib/exhibits";
export default async function SitePage({params}:{params:Promise<{id:string}>}) {
 const {id}=await params; const {orgId}=await requireSession();
 const site=await prisma.site.findFirst({where:{id,orgId},include:{photos:true,records:true,findings:true,questionnaire:true,reports:true}});
 if(!site) notFound(); const index=buildExhibitIndex(site.photos,site.records);
 return <div><div className="mb-6"><Link href="/sites" className="text-xs text-neutral-500">← Sites</Link><h1 className="text-2xl font-semibold mt-2">{site.address}</h1><p className="text-sm text-neutral-500">{site.client} · {site.propertyType} · {site.transactionType}{site.lender ? " · Lender: "+site.lender : ""}</p></div>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
 <Card title="Reconnaissance" value={site.photos.length+" photos"}><Link href={"/sites/"+site.id+"/recon"} className="text-sm underline">Open capture</Link></Card>
 <Card title="Records" value={site.records.length+" uploaded"}><Link href={"/sites/"+site.id+"/records"} className="text-sm underline">Manage records</Link></Card>
 <Card title="Report" value={site.reports.length ? "v"+site.reports.length : "Not drafted"}><Link href={"/sites/"+site.id+"/report"} className="text-sm underline">Draft report</Link></Card></div>
 <section className="bg-white border rounded-lg p-6"><h2 className="font-semibold mb-3">Exhibit index (live preview)</h2><p className="text-xs text-neutral-500 mb-4">Auto-generated from uploads. {index.photos.length} photographs, {index.appendices.length} appendices.</p>
 {index.photos.length>0&&<div className="mb-4"><p className="text-sm font-medium mb-1">Photographs</p><ol className="text-sm text-neutral-600 space-y-0.5">{index.photos.slice(0,8).map(p=><li key={p.id}>Photo {p.n} — {p.station}</li>)}{index.photos.length>8&&<li>… {index.photos.length-8} more</li>}</ol></div>}
 {index.appendices.length>0&&<div><p className="text-sm font-medium mb-1">Appendices</p><ul className="text-sm text-neutral-600 space-y-0.5">{index.appendices.map(a=><li key={a.letter}>Appendix {a.letter}: {a.title} ({a.items.length})</li>)}</ul></div>}</section></div>;
}
function Card({title,value,children}:{title:string;value:string;children:React.ReactNode}) {return <div className="bg-white border rounded-lg p-5"><p className="text-xs uppercase tracking-wide text-neutral-500">{title}</p><p className="text-lg font-semibold mb-2">{value}</p>{children}</div>;}
