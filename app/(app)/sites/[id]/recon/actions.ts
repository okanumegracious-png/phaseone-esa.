"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { saveUpload, deleteStoredUpload } from "@/lib/uploads";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/heic"]);
const MAX_BYTES = 12 * 1024 * 1024;

export async function addPhoto(siteId: string, formData: FormData) {
  const { orgId } = await requireSession();
  const site = await prisma.site.findFirst({ where: { id: siteId, orgId }, select: { id: true, status: true } });
  if (!site) throw new Error("Site not found");

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) throw new Error("No photo provided");
  if (!ALLOWED.has(file.type)) throw new Error("Unsupported image type");
  if (file.size > MAX_BYTES) throw new Error("Photo exceeds 12MB");

  const station = String(formData.get("station") || "Other").slice(0, 120);
  const description = String(formData.get("description") || "").trim().slice(0, 2000) || null;
  const latRaw = formData.get("lat");
  const lngRaw = formData.get("lng");
  const latValue = latRaw ? Number(latRaw) : null;
  const lngValue = lngRaw ? Number(lngRaw) : null;
  const lat = latValue !== null && Number.isFinite(latValue) && latValue >= -90 && latValue <= 90 ? latValue : null;
  const lng = lngValue !== null && Number.isFinite(lngValue) && lngValue >= -180 && lngValue <= 180 ? lngValue : null;
  const last = await prisma.photo.findFirst({ where: { siteId }, orderBy: { order: "desc" }, select: { order: true } });

  const url = await saveUpload(file, orgId, siteId, "photos");
  try {
    await prisma.photo.create({
      data: { siteId, station, description, lat, lng, url, order: (last?.order ?? 0) + 1 },
    });
  } catch (error) {
    await deleteStoredUpload(url).catch(() => undefined);
    throw error;
  }
  if (site.status === "INTAKE") await prisma.site.update({ where: { id: siteId }, data: { status: "RECON" } });
  revalidatePath("/sites/" + siteId + "/recon");
  revalidatePath("/sites/" + siteId);
}

export async function deletePhoto(siteId: string, photoId: string) {
  const { orgId } = await requireSession();
  const site = await prisma.site.findFirst({ where: { id: siteId, orgId }, select: { id: true } });
  if (!site) throw new Error("Site not found");
  const photo = await prisma.photo.findFirst({ where: { id: photoId, siteId }, select: { id: true, url: true } });
  if (!photo) throw new Error("Photograph not found");
  await prisma.photo.delete({ where: { id: photo.id } });
  await deleteStoredUpload(photo.url).catch(() => undefined);
  revalidatePath("/sites/" + siteId + "/recon");
  revalidatePath("/sites/" + siteId);
}

export async function completeRecon(siteId: string) {
  const { orgId } = await requireSession();
  const site = await prisma.site.findFirst({ where: { id: siteId, orgId }, select: { id: true } });
  if (!site) throw new Error("Site not found");
  await prisma.recon.upsert({
    where: { siteId },
    update: { completedAt: new Date() },
    create: { siteId, completedAt: new Date() },
  });
  await prisma.site.update({ where: { id: siteId }, data: { status: "RECORDS" } });
  revalidatePath("/sites/" + siteId + "/recon");
  revalidatePath("/sites/" + siteId);
}
