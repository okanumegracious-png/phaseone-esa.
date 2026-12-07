"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { ESIA_DEFAULTS, ESIASection } from "@/lib/esia";
import { deleteStoredUpload, saveUpload } from "@/lib/uploads";

const ProjectInput = z.object({
  title: z.string().trim().min(3).max(180),
  proponent: z.string().trim().min(2).max(180),
  sector: z.string().trim().min(2).max(100),
  assessmentType: z.enum(["EIA", "ESIA", "ESIA / ESMP", "ESMP", "RAP / LRP", "Environmental Audit"]),
  projectDescription: z.string().trim().min(10).max(10000),
  projectLocation: z.string().trim().min(3).max(300),
  state: z.string().trim().min(2).max(100),
  lga: z.string().trim().max(100).optional(),
  coordinates: z.string().trim().max(120).optional(),
  projectPhase: z.string().trim().max(100).optional(),
  projectCategory: z.string().trim().max(100).optional(),
  lender: z.string().trim().max(180).optional(),
  financingFramework: z.string().trim().max(180).optional(),
  consultantLead: z.string().trim().max(180).optional()
});

export async function createESIAProject(formData: FormData) {
  const { orgId, userId } = await requireSession();
  const parsed = ProjectInput.safeParse({
    title: formData.get("title"),
    proponent: formData.get("proponent"),
    sector: formData.get("sector"),
    assessmentType: formData.get("assessmentType"),
    projectDescription: formData.get("projectDescription"),
    projectLocation: formData.get("projectLocation"),
    state: formData.get("state"),
    lga: formData.get("lga") || undefined,
    coordinates: formData.get("coordinates") || undefined,
    projectPhase: formData.get("projectPhase") || undefined,
    projectCategory: formData.get("projectCategory") || undefined,
    lender: formData.get("lender") || undefined,
    financingFramework: formData.get("financingFramework") || undefined,
    consultantLead: formData.get("consultantLead") || undefined
  });
  if (!parsed.success) throw new Error("Complete the required project information and try again.");

  const project = await prisma.eSIAProject.create({
    data: {
      ...parsed.data,
      orgId,
      createdById: userId,
      reportNarrative: ESIA_DEFAULTS.reportNarrative as Prisma.InputJsonValue,
      remediationPlan: ESIA_DEFAULTS.remediationPlan as Prisma.InputJsonValue,
      baselineData: ESIA_DEFAULTS.baselineData as Prisma.InputJsonValue,
      stakeholderEngagement: ESIA_DEFAULTS.stakeholderEngagement as Prisma.InputJsonValue,
      impactRegister: ESIA_DEFAULTS.impactRegister as Prisma.InputJsonValue,
      esmp: ESIA_DEFAULTS.esmp as Prisma.InputJsonValue,
      regulatoryRegister: ESIA_DEFAULTS.regulatoryRegister as Prisma.InputJsonValue,
      ifcAssessment: ESIA_DEFAULTS.ifcAssessment as Prisma.InputJsonValue
    },
    select: { id: true }
  });
  revalidatePath("/esias");
  redirect("/esias/" + project.id);
}

async function getOwnedProject(projectId: string, orgId: string) {
  return prisma.eSIAProject.findFirst({ where: { id: projectId, orgId }, select: { id: true } });
}

export async function updateESIAStage(projectId: string, formData: FormData) {
  const { orgId } = await requireSession();
  if (!(await getOwnedProject(projectId, orgId))) throw new Error("Project not found.");
  const stage = z.enum(["PROJECT_REGISTRATION","SCREENING","SCOPING","TOR_APPROVAL","BASELINE_STUDIES","IMPACT_ASSESSMENT","DRAFT_ESIA","PUBLIC_DISCLOSURE","FINAL_ESIA","APPROVAL","MONITORING"]).safeParse(formData.get("stage"));
  const status = z.enum(["INTAKE","ACTIVE","TECHNICAL_REVIEW","CLIENT_REVIEW","SUBMITTED","DECISION_RECORDED","CLOSED"]).safeParse(formData.get("status"));
  if (!stage.success || !status.success) throw new Error("Choose a valid workflow stage and status.");
  await prisma.eSIAProject.update({ where: { id: projectId }, data: { stage: stage.data, status: status.data } });
  revalidatePath("/esias/" + projectId);
  revalidatePath("/esias");
}

export async function saveESIAApprovalDetails(projectId: string, formData: FormData) {
  const { orgId } = await requireSession();
  if (!(await getOwnedProject(projectId, orgId))) throw new Error("Project not found.");
  const parsed = z.object({
    authority: z.string().trim().max(180).optional(),
    reference: z.string().trim().max(180).optional(),
    date: z.string().optional(),
    conditions: z.string().trim().max(10000).optional()
  }).safeParse({
    authority: String(formData.get("authority") || ""),
    reference: String(formData.get("reference") || ""),
    date: String(formData.get("date") || ""),
    conditions: String(formData.get("conditions") || "")
  });
  if (!parsed.success) throw new Error("Check the regulatory decision details.");
  const decisionDate = parsed.data.date ? new Date(parsed.data.date) : null;
  if (decisionDate && Number.isNaN(decisionDate.getTime())) throw new Error("Enter a valid decision date.");
  await prisma.eSIAProject.update({
    where: { id: projectId },
    data: {
      approvalAuthority: parsed.data.authority || null,
      approvalReference: parsed.data.reference || null,
      approvalDate: decisionDate,
      approvalConditions: parsed.data.conditions || null
    }
  });
  revalidatePath("/esias/" + projectId);
  revalidatePath("/esias/" + projectId + "/report");
}

const ESIA_FILE_CATEGORIES = ["Baseline survey", "Laboratory result", "GIS / mapping", "Stakeholder consultation", "Permit / approval", "Project design", "Biodiversity study", "Social study", "Health & safety", "Land / livelihood", "Other"] as const;

export async function uploadESIAFile(projectId: string, formData: FormData) {
  const { orgId, userId } = await requireSession();
  const project = await prisma.eSIAProject.findFirst({ where: { id: projectId, orgId }, select: { id: true } });
  if (!project) throw new Error("Project not found.");
  const category = String(formData.get("category") || "Other");
  if (!ESIA_FILE_CATEGORIES.includes(category as typeof ESIA_FILE_CATEGORIES[number])) throw new Error("Choose a valid document category.");
  const notes = String(formData.get("notes") || "").trim().slice(0, 2000) || null;
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Choose a document to upload.");
  if (!["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"].includes(file.type)) {
    throw new Error("Upload a PDF or supported image file.");
  }
  const fileName = file.name.normalize("NFKC").replace(/[^a-zA-Z0-9._() -]/g, "_").slice(0, 240) || "evidence";
  const url = await saveUpload(file, orgId, projectId, "documents");
  try {
    await prisma.eSIAFile.create({
      data: { projectId, uploadedById: userId, fileName, category, mimeType: file.type, sizeBytes: file.size, url, notes }
    });
  } catch (error) {
    await deleteStoredUpload(url).catch(() => undefined);
    throw error;
  }
  revalidatePath("/esias/" + projectId);
  revalidatePath("/esias/" + projectId + "/report");
}

export async function deleteESIAFile(projectId: string, fileId: string) {
  const { orgId } = await requireSession();
  const project = await prisma.eSIAProject.findFirst({ where: { id: projectId, orgId }, select: { id: true } });
  if (!project) throw new Error("Project not found.");
  const file = await prisma.eSIAFile.findFirst({ where: { id: fileId, projectId }, select: { id: true, url: true } });
  if (!file) throw new Error("Document not found.");
  await prisma.eSIAFile.delete({ where: { id: file.id } });
  await deleteStoredUpload(file.url).catch(() => undefined);
  revalidatePath("/esias/" + projectId);
  revalidatePath("/esias/" + projectId + "/report");
}

export async function saveESIASection(projectId: string, section: ESIASection, formData: FormData) {
  const { orgId } = await requireSession();
  if (!(await getOwnedProject(projectId, orgId))) throw new Error("Project not found.");
  const raw = String(formData.get("content") || "");
  if (raw.length < 2 || raw.length > 50000) throw new Error("Section content must be between 2 and 50,000 characters.");

  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error("Enter valid JSON before saving this section."); }
  if (!parsed || typeof parsed !== "object") throw new Error("Section data must be a JSON object or array.");

  const arraySections: ESIASection[] = ["impactRegister", "esmp", "regulatoryRegister", "ifcAssessment"];
  if (arraySections.includes(section) && !Array.isArray(parsed)) throw new Error("This register must be a JSON array.");
  if (!arraySections.includes(section) && (Array.isArray(parsed) || parsed === null)) throw new Error("This section must be a JSON object.");

  const json = parsed as Prisma.InputJsonValue;
  switch (section) {
    case "reportNarrative": await prisma.eSIAProject.update({ where: { id: projectId }, data: { reportNarrative: json } }); break;
    case "remediationPlan": await prisma.eSIAProject.update({ where: { id: projectId }, data: { remediationPlan: json } }); break;
    case "baselineData": await prisma.eSIAProject.update({ where: { id: projectId }, data: { baselineData: json } }); break;
    case "stakeholderEngagement": await prisma.eSIAProject.update({ where: { id: projectId }, data: { stakeholderEngagement: json } }); break;
    case "impactRegister": await prisma.eSIAProject.update({ where: { id: projectId }, data: { impactRegister: json } }); break;
    case "esmp": await prisma.eSIAProject.update({ where: { id: projectId }, data: { esmp: json } }); break;
    case "regulatoryRegister": await prisma.eSIAProject.update({ where: { id: projectId }, data: { regulatoryRegister: json } }); break;
    case "ifcAssessment": await prisma.eSIAProject.update({ where: { id: projectId }, data: { ifcAssessment: json } }); break;
  }
  revalidatePath("/esias/" + projectId);
  revalidatePath("/esias/" + projectId + "/report");
}

export async function saveESIAReport(projectId: string) {
  const { orgId, userId } = await requireSession();
  const project = await prisma.eSIAProject.findFirst({ where: { id: projectId, orgId }, include: { org: true, files: { orderBy: { createdAt: "asc" } }, citations: { include: { verifiedBy: { select: { name: true } } }, orderBy: { createdAt: "asc" } }, knowledgeReferences: { include: { document: true }, orderBy: { selectedAt: "asc" } } } });
  if (!project) throw new Error("Project not found.");
  const latest = await prisma.eSIAReport.findFirst({ where: { projectId }, orderBy: { version: "desc" }, select: { version: true } });
  const version = (latest?.version ?? 0) + 1;
  const snapshot = {
    generatedAt: new Date().toISOString(),
    project: {
      id: project.id, title: project.title, proponent: project.proponent, sector: project.sector,
      assessmentType: project.assessmentType, projectDescription: project.projectDescription,
      projectLocation: project.projectLocation, state: project.state, lga: project.lga,
      coordinates: project.coordinates, projectPhase: project.projectPhase,
      projectCategory: project.projectCategory, lender: project.lender,
      financingFramework: project.financingFramework, consultantLead: project.consultantLead,
      approvalAuthority: project.approvalAuthority, approvalReference: project.approvalReference,
      approvalDate: project.approvalDate?.toISOString() ?? null, approvalConditions: project.approvalConditions,
      stage: project.stage, status: project.status
    },
    organisation: { name: project.org.name },
    framework: {
      nigeria: "Environmental Impact Assessment Act No. 86 of 1992 (Cap. E12) and applicable EIA Procedures and Charges Regulations, S.I. No. 109 of 2021. The Federal Ministry of Environment Environmental Assessment Department administers the federal EIA process.",
      nesrea: "NESREA National Environmental Regulations and permits are complementary, activity-specific obligations. They do not replace FMEnv EIA screening, review or approval.",
      lender: project.financingFramework || "Confirm applicable lender environmental and social framework",
      ifc: "IFC Performance Standards (2012) — applicability and lender adoption to be confirmed"
    },
    reportNarrative: project.reportNarrative,
    remediationPlan: project.remediationPlan,
    baselineData: project.baselineData,
    stakeholderEngagement: project.stakeholderEngagement,
    impactRegister: project.impactRegister,
    esmp: project.esmp,
    regulatoryRegister: project.regulatoryRegister,
    ifcAssessment: project.ifcAssessment,
    documents: project.files.map(file => ({ fileName: file.fileName, category: file.category, mimeType: file.mimeType, sizeBytes: file.sizeBytes, url: file.url, notes: file.notes, uploadedAt: file.createdAt.toISOString() })),
    citations: project.citations.map(citation => ({ claim: citation.claim, sourceType: citation.sourceType, sourceId: citation.sourceId, excerpt: citation.excerpt, verificationStatus: citation.verificationStatus, verifiedAt: citation.verifiedAt?.toISOString() ?? null, verifiedBy: citation.verifiedBy?.name ?? null })),
    knowledgeReferences: project.knowledgeReferences.map(reference => ({ fileName: reference.document.fileName, category: reference.document.category, url: reference.document.url, description: reference.document.description }))
  };
  const report = await prisma.eSIAReport.create({
    data: { projectId, createdById: userId, version, snapshot: snapshot as Prisma.InputJsonValue },
    select: { id: true }
  });
  revalidatePath("/esias/" + projectId);
  revalidatePath("/esias/" + projectId + "/report");
  redirect("/esias/" + projectId + "/report?version=" + version);
}
