import { createSite } from "../actions";
const PROPERTY_TYPES = ["Retail","Office","Industrial","Warehouse","Multifamily","Mixed-use","Vacant land"];
const TRANSACTION_TYPES = ["Purchase","Refinance","Lease","Development"];
export default function NewSitePage() {
  return <div className="max-w-xl"><h1 className="text-2xl font-semibold mb-6">New site intake</h1>
    <form action={createSite} className="bg-white border rounded-lg p-6 space-y-4">
      <Field label="Site address" name="address" required /><Field label="Parcel ID" name="parcelId" />
      <div className="grid grid-cols-2 gap-4"><Select label="Property type" name="propertyType" options={PROPERTY_TYPES} /><Select label="Transaction type" name="transactionType" options={TRANSACTION_TYPES} /></div>
      <Field label="Client" name="client" required /><Field label="Lender" name="lender" />
      <button className="bg-neutral-900 text-white text-sm rounded px-4 py-2">Create site</button>
    </form></div>;
}
function Field({label,name,required}:{label:string;name:string;required?:boolean}) { return <div><label className="block text-sm font-medium mb-1">{label} {required && <span className="text-red-500">*</span>}</label><input name={name} required={required} className="w-full border rounded px-3 py-2 text-sm" /></div>; }
function Select({label,name,options}:{label:string;name:string;options:string[]}) { return <div><label className="block text-sm font-medium mb-1">{label}</label><select name={name} className="w-full border rounded px-3 py-2 text-sm bg-white">{options.map(o=><option key={o} value={o}>{o}</option>)}</select></div>; }
