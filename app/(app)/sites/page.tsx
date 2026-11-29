import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
const STATUS_LABEL: Record<string, string> = { INTAKE:"Intake", RECON:"Recon", RECORDS:"Records", DRAFT:"Draft", EP_REVIEW:"EP review", SIGNED:"Signed", DELIVERED:"Delivered" };
export default async function SitesPage() {
  const { orgId } = await requireSession();
  const sites = await prisma.site.findMany({ where: { orgId }, orderBy: { createdAt: "desc" }, include: { _count: { select: { photos: true, records: true } } } });
  return <div>
    <div className="flex items-center justify-between mb-6"><div><h1 className="text-2xl font-semibold">Sites</h1><p className="text-sm text-neutral-500">{sites.length} active</p></div>
      <Link href="/sites/new" className="bg-neutral-900 text-white text-sm rounded px-4 py-2">New site</Link></div>
    {sites.length === 0 ? <div className="border rounded-lg bg-white p-10 text-center text-sm text-neutral-500">No sites yet. Create one to begin intake.</div> :
      <div className="border rounded-lg bg-white divide-y">{sites.map(s => <Link key={s.id} href={`/sites/${s.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-neutral-50">
        <div><p className="font-medium text-sm">{s.address}</p><p className="text-xs text-neutral-500">{s.client} · {s.propertyType} · {s.transactionType}</p></div>
        <div className="flex items-center gap-6 text-xs text-neutral-500"><span>{s._count.photos} photos</span><span>{s._count.records} records</span><span className="rounded-full bg-neutral-100 px-2 py-1 text-neutral-700">{STATUS_LABEL[s.status]}</span></div>
      </Link>)}</div>}
  </div>;
}
