"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { saveLocalUpload } from "@/lib/uploads";
const ALLOWED=new Set(["image/jpeg","image/png","image/webp","image/heic"]);
const MAX_BYTES=12*1024*1024;
export async function addPhoto(siteId:string,formData:FormData) {
 const {orgId}=await requireSession(); const site=await prisma.site.findFirst({where:{id:siteId,orgId},select:{id:true,status:true}});
 if(!site) throw new Error("Site not found");
 const file=formData.get("photo"); if(!(file instanceof File)||file.size===0) throw new Error("No photo provided");
 if(!ALLOWED.has(file.type)) throw new Error("Unsupported image type"); if(file.size>MAX_BYTES) throw new Error("Photo exceeds 12MB");
 const url=await saveLocalUpload(file); const station=String(formData.get("station")||"Other");
 const description=String(formData.get("description")||"").trim()||null;
 const latRaw=formData.get("lat"),lngRaw=formData.get("lng"); const lat=latRaw?Number(latRaw):null,lng=lngRaw?Number(lngRaw):null;
 const last=await prisma.photo.findFirst({where:{siteId},orderBy:{order:"desc"},select:{order:true}});
 await prisma.photo.create({data:{siteId,station,description,lat:lat!==null&&Number.isFinite(lat)?lat:null,lng:lng!==null&&Number.isFinite(lng)?lng:null,url,order:(last?.order??0)+1}});
 if(site.status==="INTAKE") await prisma.site.update({where:{id:siteId},data:{status:"RECON"}});
 revalidatePath("/sites/"+siteId+"/recon"); revalidatePath("/sites/"+siteId);
}
export async function deletePhoto(siteId:string,photoId:string) {
 const {orgId}=await requireSession(); const site=await prisma.site.findFirst({where:{id:siteId,orgId},select:{id:true}});
 if(!site) throw new Error("Site not found"); await prisma.photo.delete({where:{id:photoId,siteId}});
 revalidatePath("/sites/"+siteId+"/recon"); revalidatePath("/sites/"+siteId);
}
export async function completeRecon(siteId:string) {
 const {orgId}=await requireSession(); const site=await prisma.site.findFirst({where:{id:siteId,orgId},select:{id:true}});
 if(!site) throw new Error("Site not found");
 await prisma.recon.upsert({where:{siteId},update:{completedAt:new Date()},create:{siteId,completedAt:new Date()}});
 await prisma.site.update({where:{id:siteId},data:{status:"RECORDS"}});
 revalidatePath("/sites/"+siteId+"/recon"); revalidatePath("/sites/"+siteId);
}
