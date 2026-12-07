import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test("knowledge references, citations and report templates remain organisation-scoped", async () => {
  const suffix = randomUUID();
  let orgAId: string | undefined;
  let orgBId: string | undefined;
  let userAId: string | undefined;
  let userBId: string | undefined;
  let siteAId: string | undefined;
  let esiaAId: string | undefined;

  try {
    const orgA = await prisma.org.create({ data: { name: "Evidence test A " + suffix } });
    orgAId = orgA.id;
    const orgB = await prisma.org.create({ data: { name: "Evidence test B " + suffix } });
    orgBId = orgB.id;

    const userA = await prisma.user.create({ data: { orgId: orgA.id, email: "evidence-a-" + suffix + "@example.invalid", passwordHash: "test-only", name: "Evidence User A", role: "OWNER" } });
    userAId = userA.id;
    const userB = await prisma.user.create({ data: { orgId: orgB.id, email: "evidence-b-" + suffix + "@example.invalid", passwordHash: "test-only", name: "Evidence User B", role: "OWNER" } });
    userBId = userB.id;

    const site = await prisma.site.create({ data: { orgId: orgA.id, createdById: userA.id, address: "Evidence Test Site " + suffix, propertyType: "Industrial", transactionType: "Purchase", client: "Evidence Test Client" } });
    siteAId = site.id;
    const project = await prisma.eSIAProject.create({ data: {
      orgId: orgA.id, createdById: userA.id, title: "Evidence Test ESIA " + suffix,
      proponent: "Evidence Test Proponent", sector: "Infrastructure",
      projectDescription: "A test project description for evidence workflow verification.",
      projectLocation: "Rivers State", state: "Rivers"
    } });
    esiaAId = project.id;

    const docA = await prisma.knowledgeDocument.create({ data: {
      orgId: orgA.id, uploadedById: userA.id, fileName: "A reference.pdf",
      category: "Previous report", mimeType: "application/pdf", sizeBytes: 128,
      url: "/api/files/" + orgA.id + "/" + orgA.id + "/knowledge/" + randomUUID() + ".pdf",
      description: "Organisation A reference", tags: ["baseline"]
    } });
    const docB = await prisma.knowledgeDocument.create({ data: {
      orgId: orgB.id, uploadedById: userB.id, fileName: "B private reference.pdf",
      category: "Previous report", mimeType: "application/pdf", sizeBytes: 128,
      url: "/api/files/" + orgB.id + "/" + orgB.id + "/knowledge/" + randomUUID() + ".pdf"
    } });

    const siteReference = await prisma.knowledgeReference.create({ data: { documentId: docA.id, siteId: site.id, selectedById: userA.id } });
    const esiaReference = await prisma.knowledgeReference.create({ data: { documentId: docA.id, esiaProjectId: project.id, selectedById: userA.id } });
    assert.equal(siteReference.documentId, docA.id);
    assert.equal(esiaReference.documentId, docA.id);

    const citation = await prisma.evidenceCitation.create({ data: {
      orgId: orgA.id, createdById: userA.id, verifiedById: userA.id,
      siteId: site.id, sourceType: "SITE_FINDING", sourceId: "test-finding",
      claim: "A consultant-entered statement supported by a site finding.",
      excerpt: "Evidence excerpt", verificationStatus: "VERIFIED", verifiedAt: new Date()
    } });
    const esiaCitation = await prisma.evidenceCitation.create({ data: {
      orgId: orgA.id, createdById: userA.id, esiaProjectId: project.id,
      sourceType: "ESIA_FILE", sourceId: "test-file",
      claim: "A consultant-entered statement supported by an ESIA file."
    } });

    const template = await prisma.reportTemplate.create({ data: {
      orgId: orgA.id, createdById: userA.id, name: "Evidence test format " + suffix,
      headerText: "Organisation A", footerText: "Confidential", isDefault: true
    } });

    const orgAKnowledge = await prisma.knowledgeDocument.findMany({ where: { orgId: orgA.id } });
    const orgBKnowledge = await prisma.knowledgeDocument.findMany({ where: { orgId: orgB.id } });
    assert.deepEqual(orgAKnowledge.map((item) => item.id), [docA.id]);
    assert.deepEqual(orgBKnowledge.map((item) => item.id), [docB.id]);

    const siteCitations = await prisma.evidenceCitation.findMany({ where: { orgId: orgA.id, siteId: site.id }, include: { verifiedBy: { select: { name: true } } } });
    const esiaCitations = await prisma.evidenceCitation.findMany({ where: { orgId: orgA.id, esiaProjectId: project.id } });
    assert.equal(siteCitations.length, 1);
    assert.equal(siteCitations[0].id, citation.id);
    assert.equal(siteCitations[0].verifiedBy?.name, userA.name);
    assert.equal(esiaCitations.length, 1);
    assert.equal(esiaCitations[0].id, esiaCitation.id);

    const orgATemplates = await prisma.reportTemplate.findMany({ where: { orgId: orgA.id, isDefault: true } });
    const orgBTemplates = await prisma.reportTemplate.findMany({ where: { orgId: orgB.id, isDefault: true } });
    assert.equal(orgATemplates.length, 1);
    assert.equal(orgATemplates[0].id, template.id);
    assert.equal(orgBTemplates.length, 0);

    const siteWithReferences = await prisma.site.findFirst({ where: { id: site.id, orgId: orgA.id }, include: { knowledgeReferences: { include: { document: true } }, citations: true } });
    assert.equal(siteWithReferences?.knowledgeReferences[0]?.document.fileName, docA.fileName);
    assert.equal(siteWithReferences?.citations[0]?.verificationStatus, "VERIFIED");
    const foreignSite = await prisma.site.findFirst({ where: { id: site.id, orgId: orgB.id } });
    assert.equal(foreignSite, null);
  } finally {
    if (orgAId) {
      await prisma.evidenceCitation.deleteMany({ where: { orgId: orgAId } });
      await prisma.knowledgeReference.deleteMany({ where: { document: { orgId: orgAId } } });
      await prisma.reportTemplate.deleteMany({ where: { orgId: orgAId } });
      await prisma.knowledgeDocument.deleteMany({ where: { orgId: orgAId } });
      if (esiaAId) await prisma.eSIAProject.deleteMany({ where: { id: esiaAId } });
      if (siteAId) await prisma.site.deleteMany({ where: { id: siteAId } });
      if (userAId) await prisma.user.deleteMany({ where: { id: userAId } });
      await prisma.org.deleteMany({ where: { id: orgAId } });
    }
    if (orgBId) {
      await prisma.knowledgeDocument.deleteMany({ where: { orgId: orgBId } });
      if (userBId) await prisma.user.deleteMany({ where: { id: userBId } });
      await prisma.org.deleteMany({ where: { id: orgBId } });
    }
  }
});

test.after(async () => {
  await prisma.$disconnect();
});
