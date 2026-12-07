"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

async function getOwnedSite(siteId: string, orgId: string) {
  return prisma.site.findFirst({ where: { id: siteId, orgId }, select: { id: true } });
}

export async function createFinding(siteId: string, formData: FormData) {
  const { orgId } = await requireSession();
  if (!(await getOwnedSite(siteId, orgId))) throw new Error("Site not found");

  const parsed = z.object({
    type: z.string().trim().min(2).max(100),
    description: z.string().trim().min(5).max(5000),
    severity: z.enum(["LOW", "MEDIUM", "HIGH"]),
    photoId: z.string().optional(),
  }).safeParse({
    type: formData.get("type"),
    description: formData.get("description"),
    severity: formData.get("severity"),
    photoId: String(formData.get("photoId") || "") || undefined,
  });
  if (!parsed.success) throw new Error("Invalid finding details");

  if (parsed.data.photoId) {
    const photo = await prisma.photo.findFirst({ where: { id: parsed.data.photoId, siteId }, select: { id: true } });
    if (!photo) throw new Error("Selected photograph does not belong to this site");
  }

  await prisma.finding.create({ data: { siteId, ...parsed.data } });
  revalidatePath("/sites/" + siteId);
  revalidatePath("/sites/" + siteId + "/report");
}

export async function deleteFinding(siteId: string, findingId: string) {
  const { orgId } = await requireSession();
  if (!(await getOwnedSite(siteId, orgId))) throw new Error("Site not found");
  await prisma.finding.deleteMany({ where: { id: findingId, siteId } });
  revalidatePath("/sites/" + siteId);
  revalidatePath("/sites/" + siteId + "/report");
}

export async function saveQuestionnaire(siteId: string, formData: FormData) {
  const { orgId } = await requireSession();
  if (!(await getOwnedSite(siteId, orgId))) throw new Error("Site not found");

  const parsed = z.object({
    sentTo: z.string().trim().email().or(z.literal("")),
    answers: z.string().trim().min(2).max(20000),
    completed: z.enum(["yes", "no"]),
  }).safeParse({
    sentTo: String(formData.get("sentTo") || ""),
    answers: formData.get("answers"),
    completed: formData.get("completed"),
  });
  if (!parsed.success) throw new Error("Enter a valid recipient and JSON questionnaire response");

  let answers: unknown;
  try {
    answers = JSON.parse(parsed.data.answers);
  } catch {
    throw new Error("Questionnaire answers must be valid JSON");
  }
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    throw new Error("Questionnaire answers must be a JSON object");
  }

  const now = new Date();
  await prisma.questionnaire.upsert({
    where: { siteId },
    update: {
      sentTo: parsed.data.sentTo || null,
      sentAt: parsed.data.sentTo ? now : null,
      completedAt: parsed.data.completed === "yes" ? now : null,
      answers: answers as object,
    },
    create: {
      siteId,
      sentTo: parsed.data.sentTo || null,
      sentAt: parsed.data.sentTo ? now : null,
      completedAt: parsed.data.completed === "yes" ? now : null,
      answers: answers as object,
    },
  });
  revalidatePath("/sites/" + siteId);
  revalidatePath("/sites/" + siteId + "/report");
}

export async function generateReport(siteId: string) {
  const { orgId, userId } = await requireSession();
  const site = await prisma.site.findFirst({
    where: { id: siteId, orgId },
    include: {
      org: true,
      photos: { orderBy: [{ order: "asc" }, { takenAt: "asc" }] },
      records: { orderBy: { uploadedAt: "asc" } },
      findings: { orderBy: { createdAt: "asc" } },
      questionnaire: true,
      recon: true,
      citations: { include: { verifiedBy: { select: { name: true } } }, orderBy: { createdAt: "asc" } },
      knowledgeReferences: { include: { document: true }, orderBy: { selectedAt: "asc" } },
    },
  });
  if (!site) throw new Error("Site not found");

  const latest = await prisma.report.findFirst({ where: { siteId }, orderBy: { version: "desc" }, select: { version: true } });
  const version = (latest?.version ?? 0) + 1;
  const draftJson = {
    generatedAt: new Date().toISOString(),
    site: {
      id: site.id, address: site.address, parcelId: site.parcelId,
      propertyType: site.propertyType, transactionType: site.transactionType,
      client: site.client, lender: site.lender, status: site.status,
    },
    organisation: { name: site.org.name, astmVersion: site.org.templateVersion },
    reconnaissance: site.recon ? { startedAt: site.recon.startedAt, completedAt: site.recon.completedAt, notes: site.recon.notes } : null,
    photographs: site.photos,
    records: site.records,
    findings: site.findings,
    questionnaire: site.questionnaire,
    citations: site.citations.map(c => ({ claim: c.claim, sourceType: c.sourceType, sourceId: c.sourceId, excerpt: c.excerpt, verificationStatus: c.verificationStatus, verifiedAt: c.verifiedAt?.toISOString() ?? null, verifiedBy: c.verifiedBy?.name ?? null })),
    knowledgeReferences: site.knowledgeReferences.map(r => ({ fileName: r.document.fileName, category: r.document.category, url: r.document.url, description: r.document.description })),
  };

  const report = await prisma.report.create({
    data: { siteId, createdById: userId, version, astmVersion: site.org.templateVersion, status: "DRAFT", draftJson },
    select: { id: true },
  });
  revalidatePath("/sites/" + siteId);
  revalidatePath("/sites/" + siteId + "/report");
}
