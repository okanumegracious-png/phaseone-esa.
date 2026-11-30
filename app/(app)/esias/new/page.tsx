import Link from "next/link";
import { createESIAProject } from "../actions";

const sectors = ["Oil & gas", "Infrastructure", "Energy & power", "Transport & logistics", "Ports & marine", "Mining & minerals", "Agriculture & agribusiness", "Manufacturing & industrial", "Water & sanitation", "Urban development", "Telecommunications", "Other"];
const assessmentTypes = ["ESIA", "EIA", "ESIA / ESMP", "ESMP", "RAP / LRP", "Environmental Audit"];

export default function NewESIAProjectPage() {
  return <div className="max-w-3xl mx-auto">
    <Link href="/esias" className="text-xs text-neutral-500 hover:text-neutral-900">← ESIA workspace</Link>
    <div className="mt-3 mb-6"><p className="text-xs uppercase tracking-widest text-emerald-700 font-semibold">Project intake</p><h1 className="text-2xl font-semibold mt-1">Create an assessment</h1><p className="text-sm text-neutral-500 mt-2">Start a project file for a Nigerian EIA / ESIA assignment. You can add technical studies and lender requirements as the assignment progresses.</p></div>
    <form action={createESIAProject} className="bg-white border rounded-xl p-6 space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Project title" name="title" required placeholder="e.g. Proposed 132 kV Transmission Line Project" />
        <Field label="Project proponent / developer" name="proponent" required placeholder="Client or project company" />
        <Select label="Sector" name="sector" options={sectors} />
        <Select label="Assessment type" name="assessmentType" options={assessmentTypes} />
      </div>
      <Field label="Project description and main activities" name="projectDescription" required multiline placeholder="Describe the project components, construction and operational activities, footprint and associated facilities." />
      <div className="border-t pt-5"><h2 className="font-semibold text-sm mb-3">Project location</h2><div className="grid md:grid-cols-2 gap-4"><Field label="Project location / community" name="projectLocation" required placeholder="Town, corridor, site or host community" /><Field label="State" name="state" required placeholder="e.g. Rivers" /><Field label="Local Government Area" name="lga" placeholder="e.g. Obio/Akpor" /><Field label="Coordinates / project corridor" name="coordinates" placeholder="Coordinates, chainage or GIS reference" /></div></div>
      <div className="border-t pt-5"><h2 className="font-semibold text-sm mb-3">Delivery and financing context</h2><div className="grid md:grid-cols-2 gap-4"><Field label="Project phase" name="projectPhase" placeholder="Concept / pre-construction / construction / operation" /><Field label="FMEnv screening category" name="projectCategory" placeholder="Pending screening / Category I, II or III (as determined)" /><Field label="Lender / DFI" name="lender" placeholder="e.g. AfDB, IFC, World Bank, commercial lender" /><Field label="Applicable financing framework" name="financingFramework" placeholder="e.g. IFC Performance Standards, AfDB ISS, World Bank ESF" /><Field label="Consultant project lead" name="consultantLead" placeholder="Lead consultant / E&S manager" /></div></div>
      <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-4 text-xs text-emerald-950"><strong>Regulatory distinction:</strong> FMEnv’s Environmental Assessment Department leads the federal EIA process. NESREA requirements are tracked separately for applicable environmental regulations, permits and operational controls. Project-specific applicability must be confirmed.</div>
      <div className="flex justify-end gap-3 pt-2"><Link href="/esias" className="px-4 py-2 text-sm text-neutral-600">Cancel</Link><button className="rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-2.5 text-sm font-medium">Create project file</button></div>
    </form>
  </div>;
}
function Field({label,name,required,placeholder,multiline}:{label:string;name:string;required?:boolean;placeholder?:string;multiline?:boolean}) { return <div className={multiline?"":"min-w-0"}><label htmlFor={name} className="block text-xs font-medium text-neutral-700 mb-1.5">{label}{required && <span className="text-red-600"> *</span>}</label>{multiline?<textarea id={name} name={name} required={required} minLength={required?10:undefined} maxLength={10000} rows={4} placeholder={placeholder} className="w-full border border-neutral-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/20"/>:<input id={name} name={name} required={required} placeholder={placeholder} className="w-full min-w-0 border border-neutral-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/20"/>}</div>; }
function Select({label,name,options}:{label:string;name:string;options:string[]}) { return <div><label htmlFor={name} className="block text-xs font-medium text-neutral-700 mb-1.5">{label}</label><select id={name} name={name} defaultValue={name==="assessmentType"?"ESIA":options[0]} className="w-full border border-neutral-200 rounded-lg px-3 py-2.5 text-sm bg-white">{options.map(o=><option key={o}>{o}</option>)}</select></div>; }
