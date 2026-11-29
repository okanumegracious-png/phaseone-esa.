import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import path from "node:path";
import { File } from "node:buffer";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { saveLocalUpload } from "../lib/uploads";
import { authorizeCredentials } from "../lib/credentials";

const prisma = new PrismaClient();

test("PhaseOne core data workflows persist and remain organisation-scoped", async () => {
  const suffix = randomUUID();
  const password = "Integration-Only-" + randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  const upload = new File([new Uint8Array([137, 80, 78, 71])], "phaseone-test.png", { type: "image/png" });
  let uploadUrl: string | null = null;
  let orgAId: string | null = null;
  let orgBId: string | null = null;
  let userAId: string | null = null;
  let userBId: string | null = null;
  let siteAId: string | null = null;

  try {
    const [orgA, orgB] = await Promise.all([
      prisma.org.create({ data: { name: "TEST PhaseOne A " + suffix } }),
      prisma.org.create({ data: { name: "TEST PhaseOne B " + suffix } }),
    ]);
    orgAId = orgA.id;
    orgBId = orgB.id;

    const [userA, userB] = await Promise.all([
      prisma.user.create({ data: { orgId: orgA.id, email: "test-a-" + suffix + "@example.invalid", passwordHash, name: "Integration User A", role: "OWNER" } }),
      prisma.user.create({ data: { orgId: orgB.id, email: "test-b-" + suffix + "@example.invalid", passwordHash, name: "Integration User B", role: "OWNER" } }),
    ]);
    userAId = userA.id;
    userBId = userB.id;

    const authorized = await authorizeCredentials({ email: userA.email, password });
    assert.equal(authorized?.id, userA.id, "valid credentials should authorize the correct user");
    assert.equal(authorized?.orgId, orgA.id, "authorized session payload should carry the correct organisation");
    assert.equal(await authorizeCredentials({ email: userA.email, password: "wrong-password" }), null, "invalid password should not authorize");
    assert.equal(await authorizeCredentials({ email: "missing-" + suffix + "@example.invalid", password }), null, "unknown user should not authorize");

    const site = await prisma.site.create({
      data: {
        orgId: orgA.id,
        createdById: userA.id,
        address: "TEST PhaseOne Integration Site " + suffix,
        propertyType: "Industrial",
        transactionType: "Purchase",
        client: "Integration Test Client",
        recon: { create: { notes: "Integration reconnaissance" } },
      },
      include: { recon: true },
    });
    siteAId = site.id;
    assert.ok(site.recon, "site intake should create reconnaissance record");

    uploadUrl = await saveLocalUpload(upload);
    assert.match(uploadUrl, /^\/uploads\//);

    const photo = await prisma.photo.create({
      data: { siteId: site.id, station: "North boundary", url: uploadUrl, lat: 4.8156, lng: 7.0498, description: "Integration test photo", order: 1 },
    });
    const record = await prisma.record.create({
      data: { siteId: site.id, type: "Historical aerial photograph", source: "Integration test source", year: 2020, url: uploadUrl, notes: "Test record" },
    });
    const finding = await prisma.finding.create({
      data: { siteId: site.id, type: "REC", description: "Integration test observation", severity: "LOW", photoId: photo.id },
      include: { photo: true },
    });
    assert.equal(finding.photo?.id, photo.id, "finding should link to a same-site photograph");

    const questionnaire = await prisma.questionnaire.create({
      data: { siteId: site.id, sentTo: "reviewer@example.invalid", sentAt: new Date(), completedAt: new Date(), answers: { siteVisit: "complete", tanks: "none observed" } },
    });
    assert.equal((questionnaire.answers as { siteVisit: string }).siteVisit, "complete");

    const report = await prisma.report.create({
      data: {
        siteId: site.id,
        createdById: userA.id,
        version: 1,
        astmVersion: orgA.templateVersion,
        status: "DRAFT",
        draftJson: { siteId: site.id, findingIds: [finding.id], recordIds: [record.id], photoIds: [photo.id] },
      },
    });
    assert.equal(report.status, "DRAFT");
    assert.equal((report.draftJson as { siteId: string }).siteId, site.id);

    const orgARead = await prisma.site.findFirst({ where: { id: site.id, orgId: orgA.id } });
    const orgBRead = await prisma.site.findFirst({ where: { id: site.id, orgId: orgB.id } });
    assert.ok(orgARead, "own organisation should read its site");
    assert.equal(orgBRead, null, "another organisation must not read the site");

    const foreignPhoto = await prisma.photo.findFirst({ where: { id: photo.id, site: { orgId: orgB.id } } });
    const foreignRecord = await prisma.record.findFirst({ where: { id: record.id, site: { orgId: orgB.id } } });
    const foreignFinding = await prisma.finding.findFirst({ where: { id: finding.id, site: { orgId: orgB.id } } });
    const foreignQuestionnaire = await prisma.questionnaire.findFirst({ where: { id: questionnaire.id, site: { orgId: orgB.id } } });
    const foreignReport = await prisma.report.findFirst({ where: { id: report.id, site: { orgId: orgB.id } } });
    assert.equal(foreignPhoto, null);
    assert.equal(foreignRecord, null);
    assert.equal(foreignFinding, null);
    assert.equal(foreignQuestionnaire, null);
    assert.equal(foreignReport, null);

    const counts = await prisma.site.findUnique({
      where: { id: site.id },
      include: { photos: true, records: true, findings: true, questionnaire: true, reports: true, recon: true },
    });
    assert.equal(counts?.photos.length, 1);
    assert.equal(counts?.records.length, 1);
    assert.equal(counts?.findings.length, 1);
    assert.ok(counts?.questionnaire);
    assert.equal(counts?.reports.length, 1);
    console.log("PASS: application credential authorization, site + recon, local photo upload + metadata, record, finding/photo relation, questionnaire, report snapshot and cross-organisation isolation.");
  } finally {
    if (siteAId) await prisma.site.deleteMany({ where: { id: siteAId } });
    if (userAId || userBId) await prisma.user.deleteMany({ where: { id: { in: [userAId, userBId].filter(Boolean) as string[] } } });
    if (orgAId || orgBId) await prisma.org.deleteMany({ where: { id: { in: [orgAId, orgBId].filter(Boolean) as string[] } } });
    if (uploadUrl) await rm(path.join(process.cwd(), "public", uploadUrl.replace(/^\//, "")), { force: true });
    await prisma.$disconnect();
  }
});
