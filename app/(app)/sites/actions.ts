"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
const SiteInput = z.object({
  address: z.string().min(3), parcelId: z.string().optional(),
  propertyType: z.string().min(1), transactionType: z.string().min(1),
  lender: z.string().optional(), client: z.string().min(1),
});
export async function createSite(formData: FormData) {
  const { orgId, userId } = await requireSession();
  const parsed = SiteInput.safeParse({
    address: formData.get("address"), parcelId: formData.get("parcelId") || undefined,
    propertyType: formData.get("propertyType"), transactionType: formData.get("transactionType"),
    lender: formData.get("lender") || undefined, client: formData.get("client"),
  });
  if (!parsed.success) throw new Error("Invalid site intake");
  const site = await prisma.site.create({
    data: { ...parsed.data, orgId, createdById: userId, recon: { create: {} } },
  });
  revalidatePath("/sites");
  redirect(`/sites/${site.id}`);
}
