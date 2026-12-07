import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { saveReportTemplate, setDefaultTemplate, deleteReportTemplate } from "./actions";

const sections = [
  ["project-description","Project description"],["framework","Applicable framework"],["baseline","Baseline conditions"],["stakeholder-engagement","Stakeholder engagement"],["impact-assessment","Impact assessment"],["management-plan","Management plan"],["remediation","Remediation plan"],["regulatory-register","Regulatory register"],["lender-standards","Lender standards"],["supporting-evidence","Supporting evidence"]
];
export default async function TemplatesPage() {
  const { orgId } = await requireSession();
  const templates = await prisma.reportTemplate.findMany({ where: { orgId }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  return <div className="max-w-5xl mx-auto space-y-7">
    <div><p className="text-sm text-emerald-800 font-semibold">Organisation workspace</p><h1 className="text-3xl font-semibold mt-1">Report templates</h1><p className="text-sm text-neutral-600 mt-2 max-w-2xl">Configure the firm's report identity and preferred section sequence. The current export remains browser-printable; DOCX template merging is a separate future integration.</p></div>
    <section className="bg-white border rounded-xl p-5">
      <h2 className="font-semibold mb-1">Create a report format</h2><p className="text-xs text-neutral-500 mb-4">Set branding and the preferred section order for your organisation.</p>
      <form action={saveReportTemplate} className="grid md:grid-cols-2 gap-3">
        <label className="text-sm">Template name<input required name="name" maxLength={100} placeholder="e.g. Company ESIA Report" className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <label className="text-sm">Logo URL<input name="logoUrl" type="url" placeholder="https://..." className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <label className="text-sm md:col-span-2">Description<input name="description" maxLength={500} className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <label className="text-sm">Header text<input name="headerText" maxLength={240} placeholder="Firm name / report classification" className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <label className="text-sm">Footer text<input name="footerText" maxLength={500} placeholder="Confidentiality / contact details" className="block w-full border rounded px-3 py-2 mt-1"/></label>
        <label className="text-sm md:col-span-2">Section order <span className="text-xs text-neutral-500">(comma-separated keys, leave blank for standard order)</span><input name="sectionOrder" className="block w-full border rounded px-3 py-2 mt-1" placeholder="project-description,framework,baseline,..."/></label>
        <div className="md:col-span-2 text-xs text-neutral-500">{sections.map(([key,label])=><span key={key} className="mr-3">{key}: {label}</span>)}</div>
        <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" name="isDefault"/> Make this the organisation's default template</label>
        <div className="md:col-span-2"><button className="bg-neutral-900 text-white rounded px-4 py-2 text-sm">Save template</button></div>
      </form>
    </section>
    <section className="bg-white border rounded-xl divide-y">
      <div className="p-5"><h2 className="font-semibold">Saved report formats</h2></div>
      {templates.length ? templates.map(t=><div key={t.id} className="p-5 flex flex-wrap justify-between gap-4"><div className="min-w-0"><div className="flex items-center gap-3"><h3 className="font-semibold">{t.name}</h3>{t.isDefault && <span className="text-xs text-emerald-800 font-semibold">Default</span>}</div>{t.description && <p className="text-sm text-neutral-600 mt-1">{t.description}</p>}<p className="text-xs text-neutral-500 mt-2">{t.headerText || "No header"} · {t.footerText || "No footer"} · Updated {t.updatedAt.toLocaleDateString("en-GB")}</p>{t.logoUrl && <a className="text-xs text-emerald-800 underline" href={t.logoUrl} target="_blank" rel="noreferrer">View logo</a>}</div><div className="flex items-start gap-3">{!t.isDefault && <form action={setDefaultTemplate.bind(null,t.id)}><button className="text-xs underline">Set default</button></form>}<form action={deleteReportTemplate.bind(null,t.id)}><button className="text-xs text-red-700">Delete</button></form>}</div></div>) : <p className="p-5 text-sm text-neutral-500">No custom formats yet. The standard report layout remains in use until you create one.</p>}
    </section>
  </div>;
}
