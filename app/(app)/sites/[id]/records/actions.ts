"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { RECORD_TYPES } from "@/lib/stations";
import { saveLocalUpload } from "@/lib/uploads";
export async function addRecord(siteId:string,formData:FormData) {
 const {orgId}=await requireSession(); const site=await prisma.site.findFirst({where:{id:siteId,orgId},select:{id:true,status:true}});
 if(!site) throw new Error("Site not found"); const type=String(formData.get("type")||"Other");
 if(!RECORD_TYPES.includes(type as typeof RECORD_TYPES[number])) throw new Error("Invalid record type");
 const source=String(formData.get("source")||"").trim()||null; const yearRaw=String(formData.get("year")||"").trim(); const year=yearRaw?Number(yearRaw):null;
 if(year!==null&&(!Number.isInteger(year)||year<1800||year>2200)) throw new Error("Invalid record year");
 const notes=String(formData.get("notes")||"").trim()||null; const file=formData.get("file"); let url:string|null=null;
 if(file instanceof File&&file.size>0) { if(file.size>12*1024*1024) throw new Error("File exceeds 12MB"); if(!["application/pdf","image/jpeg","image/png","image/webp"].includes(file.type)) throw new Error("Only PDF and image files are supported"); url=await saveLocalUpload(file); }
 await prisma.record.create({data:{siteId,type,source,year,notes,url}});
 if(site.status==="INTAKE"||site.status==="RECON") await prisma.site.update({where:{id:siteId},data:{status:"RECORDS"}});
 revalidatePath("/sites/"+siteId+"/records"); revalidatePath("/sites/"+siteId);
}
export async function deleteRecord(siteId:string,recordId:string) {
 const {orgId}=await requireSession(); const site=await prisma.site.findFirst({where:{id:siteId,orgId},select:{id:true}});
 if(!site) throw new Error("Site not found"); await prisma.record.delete({where:{id:recordId,siteId}});
 revalidatePath("/sites/"+siteId+"/records"); revalidatePath("/sites/"+siteId);
}
