import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma=new PrismaClient();
async function main() {
 const org=await prisma.org.upsert({where:{id:"demo-org"},update:{},create:{id:"demo-org",name:"Ridgeline Environmental",epSignatory:"J. Alvarez, PG",templateVersion:"E1527-21"}});
 const passwordHash=await bcrypt.hash("demo1234",10);
 const user=await prisma.user.upsert({where:{email:"demo@phaseone.local"},update:{},create:{orgId:org.id,email:"demo@phaseone.local",passwordHash,name:"Demo User",role:"OWNER"}});
 const existing=await prisma.site.findFirst({where:{orgId:org.id}});
 if(!existing) await prisma.site.create({data:{orgId:org.id,createdById:user.id,address:"1420 W Industrial Blvd, Springfield",parcelId:"12-04-300-011",propertyType:"Warehouse",transactionType:"Refinance",lender:"First Meridian Bank",client:"Halcyon Holdings LLC",status:"RECORDS",recon:{create:{completedAt:new Date()}},records:{create:[{type:"EDR / Regulatory Database",source:"EDR Radius Report",year:2024},{type:"Sanborn Map",source:"Sanborn Fire Insurance Map, Sheet 14",year:1953},{type:"Aerial Photograph",source:"USGS Aerial, frame 22",year:1978}]},findings:{create:[{type:"Historic dry cleaner",description:"Former dry cleaner operated at adjacent parcel 1961–1988; vapor migration pathway not yet evaluated.",severity:"MEDIUM"}]}}});
 console.log("Seed complete. Login: demo@phaseone.local / demo1234");
}
main().finally(()=>prisma.$disconnect());
