"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";

const ESIA_SECTIONS = ["reportNarrative","remediationPlan","baselineData","stakeholderEngagement","impactRegister","esmp","regulatoryRegister","ifcAssessment"] as const;

export async function addEvidenceCitation(kind: "site" | "esia", assessmentId: string, formData: FormData) {
  const { orgId, userId } = await requireSession();
  const claim = String(formData.get("claim") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const selectedSource = String(formData.get("sourceId") || "");
  const [sourceTypeRaw, sourceIdRaw] = selectedSource.split("::", 2);
  const sourceType = sourceTypeRaw || "";
  const sourceId = sourceIdRaw || "";
  if (kind !== "site" && kind !== "esia") throw new Error("Invalid assessment type.");
  if (claim.length < 5 || claim.length > 3000) throw new Error("The report claim must be between 5 and 3,000 characters.");
  if (excerpt.length > 3000) throw new Error("The supporting excerpt is too long.");
  if (!sourceId) throw new Error("Select a supporting source.");
  if (kind === "site") {
    if (!(await prisma.site.findFirst({ where: { id: assessmentId, orgId }, select: { id: true } }))) throw new Error("Site not found.");
    const valid = sourceType === "SITE_PHOTO"
      ? await prisma.photo.findFirst({ where: { id: sourceId, siteId: assessmentId }, select: { id: true } })
      : sourceType === "SITE_RECORD"
      ? await prisma.record.findFirst({ where: { id: sourceId, siteId: assessmentId }, select: { id: true } })
      : sourceType === "SITE_FINDING"
      ? await prisma.finding.findFirst({ where: { id: sourceId, siteId: assessmentId }, select: { id: true } })
      : null;
    if (!valid) throw new Error("The selected source does not belong to this assessment.");
    await prisma.evidenceCitation.create({ data: { orgId, createdById: userId, siteId: assessmentId, sourceType, sourceId, claim, excerpt: excerpt || null } });
  } else {
    if (!(await prisma.eSIAProject.findFirst({ where: { id: assessmentId, orgId }, select: { id: true } }))) throw new Error("ESIA project not found.");
    const valid = sourceType === "ESIA_FILE"
      ? await prisma.eSIAFile.findFirst({ where: { id: sourceId, projectId: assessmentId }, select: { id: true } })
      : sourceType === "ESIA_SECTION" && (ESIA_SECTIONS as readonly string[]).includes(sourceId);
    if (!valid) throw new Error("The selected source does not belong to this assessment.");
    await prisma.evidenceCitation.create({ data: { orgId, createdById: userId, esiaProjectId: assessmentId, sourceType, sourceId, claim, excerpt: excerpt || null } });
  }
  revalidatePath("/assessments/" + kind + "/" + assessmentId + "/sources");
  revalidatePath("/assessments/" + kind + "/" + assessmentId);
}

export async function updateCitationStatus(citationId: string, kind: "site" | "esia", assessmentId: string, status: "VERIFIED" | "REJECTED" | "UNVERIFIED") {
  if (kind !== "site" && kind !== "esia") throw new Error("Invalid assessment type.");
  const { orgId, userId } = await requireSession();
  const citation = await prisma.evidenceCitation.findFirst({ where: { id: citationId, orgId, ...(kind === "site" ? { siteId: assessmentId } : { esiaProjectId: assessmentId }) }, select: { id: true } });
  if (!citation) throw new Error("Citation not found.");
  await prisma.evidenceCitation.update({ where: { id: citation.id }, data: { verificationStatus: status, verifiedById: status === "VERIFIED" ? userId : null, verifiedAt: status === "VERIFIED" ? new Date() : null } });
  revalidatePath("/assessments/" + kind + "/" + assessmentId + "/sources");
}

export async function attachKnowledgeReference(kind: "site" | "esia", assessmentId: string, documentId: string) {
  if (kind !== "site" && kind !== "esia") throw new Error("Invalid assessment type.");
  const { orgId, userId } = await requireSession();
  const doc = await prisma.knowledgeDocument.findFirst({ where: { id: documentId, orgId }, select: { id: true } });
  if (!doc) throw new Error("Knowledge document not found in this organisation.");
  if (kind === "site") {
    if (!(await prisma.site.findFirst({ where: { id: assessmentId, orgId }, select: { id: true } }))) throw new Error("Site not found.");
    await prisma.knowledgeReference.upsert({ where: { documentId_siteId: { documentId, siteId: assessmentId } }, update: { selectedById: userId }, create: { documentId, siteId: assessmentId, selectedById: userId } });
  } else {
    if (!(await prisma.eSIAProject.findFirst({ where: { id: assessmentId, orgId }, select: { id: true } }))) throw new Error("ESIA project not found.");
    await prisma.knowledgeReference.upsert({ where: { documentId_esiaProjectId: { documentId, esiaProjectId: assessmentId } }, update: { selectedById: userId }, create: { documentId, esiaProjectId: assessmentId, selectedById: userId } });
  }
  revalidatePath("/assessments/" + kind + "/" + assessmentId + "/sources");
}

export async function detachKnowledgeReference(referenceId: string, kind: "site" | "esia", assessmentId: string) {
  if (kind !== "site" && kind !== "esia") throw new Error("Invalid assessment type.");
  const { orgId } = await requireSession();
  const where = kind === "site"
    ? { id: referenceId, siteId: assessmentId, document: { orgId } }
    : { id: referenceId, esiaProjectId: assessmentId, document: { orgId } };
  await prisma.knowledgeReference.deleteMany({ where });
  revalidatePath("/assessments/" + kind + "/" + assessmentId + "/sources");
}

export async function attachKnowledgeReferenceFromForm(kind: "site" | "esia", assessmentId: string, formData: FormData) {
  const documentId = String(formData.get("documentId") || "");
  if (!documentId) throw new Error("Select a knowledge reference.");
  await attachKnowledgeReference(kind, assessmentId, documentId);
}
