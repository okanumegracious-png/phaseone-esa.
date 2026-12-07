"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { deleteStoredUpload, saveUpload } from "@/lib/uploads";

const categories = ["Previous report", "Regulatory guidance", "Baseline study", "Technical reference", "Other"] as const;

export async function uploadKnowledgeDocument(formData: FormData) {
  const { orgId, userId } = await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) throw new Error("Choose a PDF or image.");
  if (!["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"].includes(file.type)) throw new Error("Upload a PDF or supported image.");
  const category = String(formData.get("category") || "Other");
  if (!categories.includes(category as typeof categories[number])) throw new Error("Choose a valid category.");
  const fileName = file.name.normalize("NFKC").replace(/[^a-zA-Z0-9._() -]/g, "_").slice(0, 240) || "reference";
  const description = String(formData.get("description") || "").trim().slice(0, 2000) || null;
  const tags = String(formData.get("tags") || "").split(",").map((tag) => tag.trim().slice(0, 40)).filter(Boolean).slice(0, 12);
  const url = await saveUpload(file, orgId, orgId, "knowledge");
  try {
    await prisma.knowledgeDocument.create({ data: { orgId, uploadedById: userId, fileName, category, mimeType: file.type, sizeBytes: file.size, url, description, tags } });
  } catch (error) {
    await deleteStoredUpload(url).catch(() => undefined);
    throw error;
  }
  revalidatePath("/library");
}

export async function deleteKnowledgeDocument(documentId: string) {
  const { orgId } = await requireSession();
  const document = await prisma.knowledgeDocument.findFirst({ where: { id: documentId, orgId }, select: { id: true, url: true } });
  if (!document) throw new Error("Reference not found.");
  await prisma.knowledgeDocument.delete({ where: { id: document.id } });
  await deleteStoredUpload(document.url).catch(() => undefined);
  revalidatePath("/library");
  revalidatePath("/assessments");
}
