import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { buildPrivateFileUrl, readStoredUpload } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  try {
    const { orgId } = await requireSession();
    const { key: segments } = await params;
    if (!segments?.length || segments.some((part) => !part || part === "." || part === "..")) {
      return new NextResponse("Not found", { status: 404 });
    }
    const key = segments.join("/");
    const url = buildPrivateFileUrl(key);

    const [photo, record, esiaFile, knowledgeDocument] = await Promise.all([
      prisma.photo.findFirst({ where: { url, site: { orgId } }, select: { id: true } }),
      prisma.record.findFirst({ where: { url, site: { orgId } }, select: { id: true } }),
      prisma.eSIAFile.findFirst({ where: { url, project: { orgId } }, select: { id: true } }),
      prisma.knowledgeDocument.findFirst({ where: { url, orgId }, select: { id: true } }),
    ]);
    if (!photo && !record && !esiaFile && !knowledgeDocument) return new NextResponse("Not found", { status: 404 });

    const file = await readStoredUpload(key);
    return new NextResponse(new Uint8Array(file.body), {
      status: 200,
      headers: {
        "Content-Type": file.contentType,
        "Content-Length": String(file.body.byteLength),
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
