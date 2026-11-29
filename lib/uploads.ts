import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
export async function saveLocalUpload(file: File) {
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const rawExt = path.extname(file.name).toLowerCase();
  const ext = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".pdf"].includes(rawExt) ? rawExt : "";
  const filename = `${crypto.randomUUID()}${ext || (file.type === "application/pdf" ? ".pdf" : ".jpg")}`;
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${filename}`;
}
