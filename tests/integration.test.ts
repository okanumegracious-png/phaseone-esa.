import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawn, type ChildProcess } from "node:child_process";
import { rm } from "node:fs/promises";
import path from "node:path";
import { File } from "node:buffer";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { saveUpload, deleteStoredUpload } from "../lib/uploads";
import { authorizeCredentials } from "../lib/credentials";

const prisma = new PrismaClient();

test("PhaseOne core data workflows persist and remain organisation-scoped", async () => {
  const suffix = randomUUID();
  const password = "Integration-Only-" + randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  const upload = new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "phaseone-test.png", { type: "image/png" });
  let uploadUrl: string | null = null;
  let orgAId: string | null = null;
  let orgBId: string | null = null;
  let userAId: string | null = null;
  let userBId: string | null = null;
  let siteAId: string | null = null;
  let esiaProjectId: string | null = null;
  let esiaUploadUrl: string | null = null;
  let nextServer: ChildProcess | null = null;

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

    const baseUrl = "http://127.0.0.1:3010";
    nextServer = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3010"], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        AUTH_SECRET: randomUUID() + randomUUID(),
        AUTH_TRUST_HOST: "true",
        AUTH_URL: baseUrl,
        NEXTAUTH_URL: baseUrl,
      },
      stdio: "ignore",
    });

    let ready = false;
    for (let attempt = 0; attempt < 40; attempt++) {
      if (nextServer.exitCode !== null) throw new Error("Next.js test server exited before becoming ready");
      try {
        const health = await fetch(baseUrl + "/api/auth/providers");
        if (health.ok) { ready = true; break; }
      } catch {}
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    assert.equal(ready, true, "Next.js application should start for HTTP authentication tests");

    const unauthenticatedESIA = await fetch(baseUrl + "/esias", { redirect: "manual" });
    assert.ok([302, 307].includes(unauthenticatedESIA.status), "Nigeria ESIA workspace should require authentication");
    assert.match(unauthenticatedESIA.headers.get("location") || "", /\/login/);
    const unauthenticated = await fetch(baseUrl + "/sites", { redirect: "manual" });
    assert.ok([302, 307].includes(unauthenticated.status), "protected sites route should redirect unauthenticated visitors");
    assert.match(unauthenticated.headers.get("location") || "", /\/login/);

    const csrfResponse = await fetch(baseUrl + "/api/auth/csrf");
    assert.equal(csrfResponse.ok, true);
    const csrf = await csrfResponse.json() as { csrfToken: string };
    const csrfCookie = (csrfResponse.headers.get("set-cookie") || "").split(";")[0];
    assert.ok(csrfCookie.includes("csrf-token"), "Auth.js should issue a CSRF cookie");

    const callbackResponse = await fetch(baseUrl + "/api/auth/callback/credentials", {
      method: "POST",
      redirect: "manual",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie: csrfCookie,
        "x-auth-return-redirect": "1",
      },
      body: new URLSearchParams({
        csrfToken: csrf.csrfToken,
        callbackUrl: baseUrl + "/sites",
        email: userA.email,
        password,
      }),
    });
    const authCookies = callbackResponse.headers.get("set-cookie") || "";
    const sessionCookie = authCookies.match(/(?:__Secure-)?authjs\.session-token=[^;,]+/)?.[0];
    assert.ok(sessionCookie, "successful credentials callback should issue a session cookie");

    const sessionResponse = await fetch(baseUrl + "/api/auth/session", { headers: { cookie: sessionCookie } });
    assert.equal(sessionResponse.ok, true);
    const session = await sessionResponse.json() as { user?: { id?: string; orgId?: string } };
    assert.equal(session.user?.id, userA.id, "session should identify the authenticated user");
    assert.equal(session.user?.orgId, orgA.id, "session should carry the user's organisation");

    const authenticated = await fetch(baseUrl + "/sites", { headers: { cookie: sessionCookie } });
    assert.equal(authenticated.status, 200, "authenticated user should access the protected sites workspace");
    const authenticatedESIA = await fetch(baseUrl + "/esias", { headers: { cookie: sessionCookie } });
    assert.equal(authenticatedESIA.status, 200, "authenticated user should access the Nigeria ESIA workspace");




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

    const esiaProject = await prisma.eSIAProject.create({
      data: {
        orgId: orgA.id,
        createdById: userA.id,
        title: "TEST Nigeria ESIA " + suffix,
        proponent: "Integration Test Proponent",
        sector: "Infrastructure",
        assessmentType: "ESIA",
        projectDescription: "Test transmission infrastructure project for ESIA integration coverage.",
        projectLocation: "Test project corridor",
        state: "Rivers",
        lga: "Obio/Akpor",
        financingFramework: "IFC Performance Standards (2012)",
        baselineData: { physicalEnvironment: { airQuality: "sample baseline" } },
        impactRegister: [{ activity: "Construction", receptor: "Surface water", significance: "Medium" }],
        ifcAssessment: [{ standard: "PS1", applicability: "To be assessed" }]
      }
    });
    esiaProjectId = esiaProject.id;
    esiaUploadUrl = await saveUpload(upload, orgA.id, esiaProject.id, "documents");
    const esiaFile = await prisma.eSIAFile.create({
      data: {
        projectId: esiaProject.id,
        uploadedById: userA.id,
        fileName: "TEST baseline evidence.png",
        category: "Baseline survey",
        mimeType: "image/png",
        sizeBytes: 8,
        url: esiaUploadUrl,
        notes: "Private evidence integration test"
      }
    });
    const ownESIADetailResponse = await fetch(baseUrl + "/esias/" + esiaProject.id, { headers: { cookie: sessionCookie } });
    assert.equal(ownESIADetailResponse.status, 200, "project organisation should open its ESIA workbench");
    const ownESIAReportResponse = await fetch(baseUrl + "/esias/" + esiaProject.id + "/report", { headers: { cookie: sessionCookie } });
    assert.equal(ownESIAReportResponse.status, 200, "project organisation should render the ESIA report assembly");
    const ownESIAReportHtml = await ownESIAReportResponse.text();
    assert.match(ownESIAReportHtml, /ESIA report assembly/);

    const esiaReport = await prisma.eSIAReport.create({
      data: { projectId: esiaProject.id, createdById: userA.id, version: 1, snapshot: { projectId: esiaProject.id, ifcStandards: ["PS1", "PS2", "PS3", "PS4", "PS5", "PS6", "PS7", "PS8"] } }
    });
    assert.equal((esiaReport.snapshot as { projectId: string }).projectId, esiaProject.id);
    assert.equal(esiaFile.projectId, esiaProject.id);

    const csrfBResponse = await fetch(baseUrl + "/api/auth/csrf");
    const csrfB = await csrfBResponse.json() as { csrfToken: string };
    const csrfBCookie = (csrfBResponse.headers.get("set-cookie") || "").split(";")[0];
    const loginBResponse = await fetch(baseUrl + "/api/auth/callback/credentials", {
      method: "POST",
      redirect: "manual",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        cookie: csrfBCookie,
        "x-auth-return-redirect": "1",
      },
      body: new URLSearchParams({
        csrfToken: csrfB.csrfToken,
        callbackUrl: baseUrl + "/sites",
        email: userB.email,
        password,
      }),
    });
    const sessionCookieB = (loginBResponse.headers.get("set-cookie") || "").match(/(?:__Secure-)?authjs\.session-token=[^;,]+/)?.[0];
    assert.ok(sessionCookieB, "second organisation user should receive an independent session cookie");
    const foreignESIAResponse = await fetch(baseUrl + "/esias/" + esiaProject.id, { headers: { cookie: sessionCookieB } });
    assert.equal(foreignESIAResponse.status, 404, "a different organisation must not open another organisation’s ESIA project");
    const orgBESIAResponse = await fetch(baseUrl + "/esias", { headers: { cookie: sessionCookieB } });
    const orgBESIAHtml = await orgBESIAResponse.text();
    assert.equal(orgBESIAHtml.includes(esiaProject.title), false, "ESIA project listings must be organisation-scoped");
    const ownESIAFile = await fetch(baseUrl + esiaUploadUrl, { headers: { cookie: sessionCookie } });
    assert.equal(ownESIAFile.status, 200, "project organisation should retrieve private ESIA evidence");
    assert.deepEqual(Buffer.from(await ownESIAFile.arrayBuffer()), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const foreignESIAFile = await fetch(baseUrl + esiaUploadUrl, { headers: { cookie: sessionCookieB } });
    assert.equal(foreignESIAFile.status, 404, "another organisation must not retrieve ESIA evidence");
    const anonymousESIAFile = await fetch(baseUrl + esiaUploadUrl);
    assert.equal(anonymousESIAFile.status, 404, "anonymous visitors must not retrieve ESIA evidence");
    const foreignSiteResponse = await fetch(baseUrl + "/sites/" + site.id, { headers: { cookie: sessionCookieB } });
    assert.equal(foreignSiteResponse.status, 404, "a different organisation must not open another organisation's site");
    const orgBSitesResponse = await fetch(baseUrl + "/sites", { headers: { cookie: sessionCookieB } });
    const orgBSitesHtml = await orgBSitesResponse.text();
    assert.equal(orgBSitesHtml.includes(site.address), false, "site listings must not reveal another organisation's site");

    uploadUrl = await saveUpload(upload, orgA.id, site.id, "photos");
    assert.match(uploadUrl, /^\/api\/files\//);

    const photo = await prisma.photo.create({
      data: { siteId: site.id, station: "North boundary", url: uploadUrl, lat: 4.8156, lng: 7.0498, description: "Integration test photo", order: 1 },
    });
    const record = await prisma.record.create({
      data: { siteId: site.id, type: "Historical aerial photograph", source: "Integration test source", year: 2020, url: uploadUrl, notes: "Test record" },
    });

    const ownFileResponse = await fetch(baseUrl + uploadUrl, { headers: { cookie: sessionCookie } });
    assert.equal(ownFileResponse.status, 200, "an authenticated organisation member should retrieve its stored file");
    assert.deepEqual(Buffer.from(await ownFileResponse.arrayBuffer()), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const foreignFileResponse = await fetch(baseUrl + uploadUrl, { headers: { cookie: sessionCookieB } });
    assert.equal(foreignFileResponse.status, 404, "another organisation must not retrieve a private file");
    const anonymousFileResponse = await fetch(baseUrl + uploadUrl);
    assert.equal(anonymousFileResponse.status, 404, "anonymous visitors must not retrieve private files");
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
    console.log("PASS: Auth.js HTTP sign-in for two organisations, protected Phase I and Nigeria ESIA workspaces, cross-organisation project isolation, credentials, Phase I site + recon, private photo and ESIA evidence storage, organisation-scoped file retrieval, finding/photo relation, questionnaire, Phase I report and versioned ESIA report snapshots.");
  } finally {
    if (nextServer && nextServer.exitCode === null) nextServer.kill("SIGTERM");
    if (siteAId) await prisma.site.deleteMany({ where: { id: siteAId } });
    if (esiaProjectId) await prisma.eSIAProject.deleteMany({ where: { id: esiaProjectId } });
    if (esiaUploadUrl) await deleteStoredUpload(esiaUploadUrl).catch(() => undefined);
    if (userAId || userBId) await prisma.user.deleteMany({ where: { id: { in: [userAId, userBId].filter(Boolean) as string[] } } });
    if (orgAId || orgBId) await prisma.org.deleteMany({ where: { id: { in: [orgAId, orgBId].filter(Boolean) as string[] } } });
    if (uploadUrl) await deleteStoredUpload(uploadUrl).catch(() => undefined);
    await prisma.$disconnect();
  }
});
