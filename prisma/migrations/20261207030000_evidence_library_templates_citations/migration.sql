CREATE TABLE "KnowledgeDocument" (
  "id" TEXT NOT NULL,
  "orgId" TEXT NOT NULL,
  "uploadedById" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "url" TEXT NOT NULL,
  "description" TEXT,
  "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "KnowledgeReference" (
  "id" TEXT NOT NULL,
  "documentId" TEXT NOT NULL,
  "siteId" TEXT,
  "esiaProjectId" TEXT,
  "selectedById" TEXT NOT NULL,
  "selectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "KnowledgeReference_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ReportTemplate" (
  "id" TEXT NOT NULL,
  "orgId" TEXT NOT NULL,
  "createdById" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "logoUrl" TEXT,
  "headerText" TEXT,
  "footerText" TEXT,
  "sectionOrder" JSONB,
  "isDefault" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ReportTemplate_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "EvidenceCitation" (
  "id" TEXT NOT NULL,
  "orgId" TEXT NOT NULL,
  "createdById" TEXT NOT NULL,
  "siteId" TEXT,
  "esiaProjectId" TEXT,
  "sourceType" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "claim" TEXT NOT NULL,
  "excerpt" TEXT,
  "verificationStatus" TEXT NOT NULL DEFAULT 'UNVERIFIED',
  "verifiedById" TEXT,
  "verifiedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "EvidenceCitation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "KnowledgeDocument_url_key" ON "KnowledgeDocument"("url");
CREATE INDEX "KnowledgeDocument_orgId_category_createdAt_idx" ON "KnowledgeDocument"("orgId","category","createdAt");
CREATE UNIQUE INDEX "KnowledgeReference_documentId_siteId_key" ON "KnowledgeReference"("documentId","siteId");
CREATE UNIQUE INDEX "KnowledgeReference_documentId_esiaProjectId_key" ON "KnowledgeReference"("documentId","esiaProjectId");
CREATE INDEX "KnowledgeReference_siteId_idx" ON "KnowledgeReference"("siteId");
CREATE INDEX "KnowledgeReference_esiaProjectId_idx" ON "KnowledgeReference"("esiaProjectId");
CREATE UNIQUE INDEX "ReportTemplate_orgId_name_key" ON "ReportTemplate"("orgId","name");
CREATE INDEX "ReportTemplate_orgId_isDefault_idx" ON "ReportTemplate"("orgId","isDefault");
CREATE INDEX "EvidenceCitation_orgId_siteId_createdAt_idx" ON "EvidenceCitation"("orgId","siteId","createdAt");
CREATE INDEX "EvidenceCitation_orgId_esiaProjectId_createdAt_idx" ON "EvidenceCitation"("orgId","esiaProjectId","createdAt");
CREATE INDEX "EvidenceCitation_sourceType_sourceId_idx" ON "EvidenceCitation"("sourceType","sourceId");
ALTER TABLE "KnowledgeDocument" ADD CONSTRAINT "KnowledgeDocument_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Org"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "KnowledgeDocument" ADD CONSTRAINT "KnowledgeDocument_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "KnowledgeReference" ADD CONSTRAINT "KnowledgeReference_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "KnowledgeReference" ADD CONSTRAINT "KnowledgeReference_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "KnowledgeReference" ADD CONSTRAINT "KnowledgeReference_esiaProjectId_fkey" FOREIGN KEY ("esiaProjectId") REFERENCES "ESIAProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReportTemplate" ADD CONSTRAINT "ReportTemplate_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Org"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReportTemplate" ADD CONSTRAINT "ReportTemplate_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EvidenceCitation" ADD CONSTRAINT "EvidenceCitation_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Org"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EvidenceCitation" ADD CONSTRAINT "EvidenceCitation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EvidenceCitation" ADD CONSTRAINT "EvidenceCitation_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "EvidenceCitation" ADD CONSTRAINT "EvidenceCitation_esiaProjectId_fkey" FOREIGN KEY ("esiaProjectId") REFERENCES "ESIAProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "EvidenceCitation" ADD CONSTRAINT "EvidenceCitation_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
