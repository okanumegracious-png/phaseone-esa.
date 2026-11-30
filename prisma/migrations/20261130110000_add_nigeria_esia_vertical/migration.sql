CREATE TYPE "ESIAStage" AS ENUM (
  'PROJECT_REGISTRATION',
  'SCREENING',
  'SCOPING',
  'TOR_APPROVAL',
  'BASELINE_STUDIES',
  'IMPACT_ASSESSMENT',
  'DRAFT_ESIA',
  'PUBLIC_DISCLOSURE',
  'FINAL_ESIA',
  'APPROVAL',
  'MONITORING'
);

CREATE TYPE "ESIAStatus" AS ENUM (
  'INTAKE',
  'ACTIVE',
  'TECHNICAL_REVIEW',
  'CLIENT_REVIEW',
  'SUBMITTED',
  'DECISION_RECORDED',
  'CLOSED'
);

CREATE TABLE "ESIAProject" (
  "id" TEXT NOT NULL,
  "orgId" TEXT NOT NULL,
  "createdById" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "proponent" TEXT NOT NULL,
  "sector" TEXT NOT NULL,
  "assessmentType" TEXT NOT NULL DEFAULT 'ESIA',
  "projectDescription" TEXT NOT NULL,
  "projectLocation" TEXT NOT NULL,
  "state" TEXT NOT NULL,
  "lga" TEXT,
  "coordinates" TEXT,
  "projectPhase" TEXT,
  "projectCategory" TEXT,
  "lender" TEXT,
  "financingFramework" TEXT,
  "consultantLead" TEXT,
  "approvalAuthority" TEXT,
  "approvalReference" TEXT,
  "approvalDate" TIMESTAMP(3),
  "approvalConditions" TEXT,
  "stage" "ESIAStage" NOT NULL DEFAULT 'PROJECT_REGISTRATION',
  "status" "ESIAStatus" NOT NULL DEFAULT 'INTAKE',
  "baselineData" JSONB,
  "stakeholderEngagement" JSONB,
  "impactRegister" JSONB,
  "esmp" JSONB,
  "regulatoryRegister" JSONB,
  "ifcAssessment" JSONB,
  "reportNarrative" JSONB,
  "remediationPlan" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ESIAProject_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ESIAReport" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 1,
  "status" "ReportStatus" NOT NULL DEFAULT 'DRAFT',
  "snapshot" JSONB NOT NULL,
  "createdById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ESIAReport_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ESIAReport_projectId_version_key" ON "ESIAReport"("projectId", "version");
CREATE INDEX "ESIAProject_orgId_createdAt_idx" ON "ESIAProject"("orgId", "createdAt");
CREATE INDEX "ESIAProject_createdById_idx" ON "ESIAProject"("createdById");
CREATE INDEX "ESIAProject_stage_status_idx" ON "ESIAProject"("stage", "status");
CREATE INDEX "ESIAReport_createdById_idx" ON "ESIAReport"("createdById");

ALTER TABLE "ESIAProject" ADD CONSTRAINT "ESIAProject_orgId_fkey"
  FOREIGN KEY ("orgId") REFERENCES "Org"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ESIAProject" ADD CONSTRAINT "ESIAProject_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ESIAReport" ADD CONSTRAINT "ESIAReport_projectId_fkey"
  FOREIGN KEY ("projectId") REFERENCES "ESIAProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ESIAReport" ADD CONSTRAINT "ESIAReport_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


CREATE TABLE "ESIAFile" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "uploadedById" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "url" TEXT NOT NULL,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ESIAFile_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ESIAFile_url_key" ON "ESIAFile"("url");
CREATE INDEX "ESIAFile_projectId_createdAt_idx" ON "ESIAFile"("projectId", "createdAt");
CREATE INDEX "ESIAFile_uploadedById_idx" ON "ESIAFile"("uploadedById");

ALTER TABLE "ESIAFile" ADD CONSTRAINT "ESIAFile_projectId_fkey"
  FOREIGN KEY ("projectId") REFERENCES "ESIAProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ESIAFile" ADD CONSTRAINT "ESIAFile_uploadedById_fkey"
  FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
