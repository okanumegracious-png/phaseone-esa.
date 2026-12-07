"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

const SECTIONS = ["project-description","framework","baseline","stakeholder-engagement","impact-assessment","management-plan","remediation","regulatory-register","lender-standards","supporting-evidence"] as const;

export async function saveReportTemplate(formData: FormData) {
  const { orgId, userId } = await requireSession();
  const name = String(formData.get("name") || "").trim().slice(0, 100);
  if (name.length < 2) throw new Error("Template name must contain at least two characters.");
  const description = String(formData.get("description") || "").trim().slice(0, 500) || null;
  const logoUrlRaw = String(formData.get("logoUrl") || "").trim();
  let logoUrl: string | null = null;
  if (logoUrlRaw) {
    try { const url = new URL(logoUrlRaw); if (url.protocol !== "https:") throw new Error(); logoUrl = url.toString(); }
    catch { throw new Error("Logo URL must be a valid HTTPS URL."); }
  }
  const headerText = String(formData.get("headerText") || "").trim().slice(0, 240) || null;
  const footerText = String(formData.get("footerText") || "").trim().slice(0, 500) || null;
  const sectionOrder = String(formData.get("sectionOrder") || "").split(",").map(v => v.trim()).filter((v): v is typeof SECTIONS[number] => (SECTIONS as readonly string[]).includes(v));
  const isDefault = formData.get("isDefault") === "on";
  await prisma.$transaction(async (tx) => {
    if (isDefault) await tx.reportTemplate.updateMany({ where: { orgId }, data: { isDefault: false } });
    await tx.reportTemplate.create({ data: { orgId, createdById: userId, name, description, logoUrl, headerText, footerText, sectionOrder, isDefault } });
  });
  revalidatePath("/templates");
  revalidatePath("/sites");
  revalidatePath("/esias");
}

export async function setDefaultTemplate(templateId: string) {
  const { orgId } = await requireSession();
  const template = await prisma.reportTemplate.findFirst({ where: { id: templateId, orgId }, select: { id: true } });
  if (!template) throw new Error("Template not found.");
  await prisma.$transaction([
    prisma.reportTemplate.updateMany({ where: { orgId }, data: { isDefault: false } }),
    prisma.reportTemplate.update({ where: { id: templateId }, data: { isDefault: true } })
  ]);
  revalidatePath("/templates");
}

export async function deleteReportTemplate(templateId: string) {
  const { orgId } = await requireSession();
  await prisma.reportTemplate.deleteMany({ where: { id: templateId, orgId } });
  revalidatePath("/templates");
}
