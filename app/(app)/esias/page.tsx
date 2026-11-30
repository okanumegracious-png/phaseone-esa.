import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { ESIA_STAGES, ESIA_STATUS_LABEL } from "@/lib/esia";

export default async function ESIAWorkspacePage() {
  const { orgId } = await requireSession();
  const projects = await prisma.eSIAProject.findMany({
    where: { orgId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { reports: true } } }
  });
  const active = projects.filter(p => !["DECISION_RECORDED", "CLOSED"].includes(p.status)).length;
  const approved = projects.filter(p => p.status === "DECISION_RECORDED").length;
  const stageLabel = (value: string) => ESIA_STAGES.find(([key]) => key === value)?.[1] || value;

  return <div className="space-y-7">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs uppercase tracking-[0.18em] text-emerald-700 font-semibold mb-2">Nigeria environmental & social assessment</p><h1 className="text-3xl font-semibold tracking-tight">ESIA workspace</h1><p className="text-sm text-neutral-500 mt-2 max-w-2xl">Manage Nigerian EIA / ESIA assignments, baseline studies, stakeholder engagement, impact registers, ESMPs and lender standards in one project file.</p></div>
      <Link href="/esias/new" className="rounded-lg bg-emerald-800 text-white px-4 py-2.5 text-sm font-medium hover:bg-emerald-900">+ New assessment</Link>
    </div>
    <div className="grid sm:grid-cols-3 gap-3">
      <Metric label="Total assessments" value={projects.length} />
      <Metric label="Active assignments" value={active} />
      <Metric label="Decision recorded" value={approved} />
    </div>
    <section className="rounded-xl border bg-white overflow-hidden">
      <div className="px-5 py-4 border-b flex items-center justify-between"><div><h2 className="font-semibold">Assessment portfolio</h2><p className="text-xs text-neutral-500 mt-1">Organisation-isolated project register</p></div><span className="text-xs text-neutral-500">{projects.length} projects</span></div>
      {projects.length === 0 ? <div className="p-12 text-center"><div className="mx-auto mb-3 w-12 h-12 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center text-xl">⌁</div><h3 className="font-medium">No ESIA assignments yet</h3><p className="text-sm text-neutral-500 mt-1 mb-5">Create your first Nigerian environmental and social assessment project.</p><Link href="/esias/new" className="inline-flex rounded-lg bg-emerald-800 text-white px-4 py-2 text-sm">Create assessment</Link></div> :
      <div className="divide-y">{projects.map(project => <Link key={project.id} href={"/esias/" + project.id} className="block px-5 py-4 hover:bg-emerald-50/40 transition-colors">
        <div className="flex flex-wrap justify-between gap-3"><div className="min-w-0"><h3 className="font-medium text-sm">{project.title}</h3><p className="text-xs text-neutral-500 mt-1">{project.proponent} · {project.sector} · {project.state}{project.lga ? ", " + project.lga : ""}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs">{ESIA_STATUS_LABEL[project.status]}</span><span className="text-xs text-neutral-500">{project._count.reports} report versions</span></div></div>
        <div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-emerald-800 font-medium">{stageLabel(project.stage)}</span><span className="text-xs text-neutral-400">Updated {project.updatedAt.toLocaleDateString("en-GB")}</span></div>
      </Link>)}</div>}
    </section>
    <p className="text-xs text-neutral-500">Framework note: Nigeria’s statutory EIA process is administered by the Federal Ministry of Environment’s Environmental Assessment Department. NESREA regulations and permits are tracked as complementary obligations where applicable.</p>
  </div>;
}
function Metric({label,value}:{label:string;value:number}) { return <div className="rounded-xl border bg-white p-5"><p className="text-xs text-neutral-500">{label}</p><p className="text-2xl font-semibold mt-2 tabular-nums">{value}</p></div>; }
