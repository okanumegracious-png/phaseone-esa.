# PhaseOne — Environmental & Social Assessment Workspace

PhaseOne is a multi-vertical, organisation-scoped environmental assessment application. It now includes a Nigeria-focused EIA / ESIA project workspace alongside the original US Phase I ESA workflow.

## Product architecture
- Shared Next.js application, Auth.js credentials authentication, PostgreSQL database and private object storage.
- Organisation-scoped access to project records, reports and private evidence files.
- Nigeria ESIA workspace at `/esias`.
- Original Phase I ESA workflow retained at `/sites`.
- Versioned report snapshots and browser print-to-PDF assembly.
- Integration coverage for Nigeria ESIA project isolation, report snapshots and private evidence retrieval.

## Nigeria ESIA vertical
Project files include:
- Project proponent, sector, location, assessment type, lender / DFI and financing framework.
- Workflow from project registration and screening through scoping, Terms of Reference, baseline studies, impact assessment, draft report, disclosure, final report, approval and monitoring.
- Environmental and social baseline data structure, methodology and data-gap tracking.
- ESIA narrative sections for non-technical summary, project justification, alternatives, assessment approach, cumulative / transboundary effects and conclusions.
- Stakeholder mapping, consultation records, information disclosure and grievance mechanism.
- Impact register and Environmental & Social Management Plan (ESMP).
- Nigeria regulatory obligations register, including FMEnv EIA process and relevant NESREA / State / sector permits.
- IFC Performance Standards 1–8 applicability and action tracker.
- Optional oil and gas / contaminated-land remediation and closure plan.
- Private supporting-evidence library for baseline surveys, laboratory results, GIS, consultation records, permits and specialist studies.
- Saved, versioned report snapshots and print-ready report assembly.

## Regulatory framework notes
The platform deliberately distinguishes the roles of the relevant institutions:
- The Federal Ministry of Environment's Environmental Assessment Department administers the federal EIA process under the Environmental Impact Assessment Act No. 86 of 1992 (Cap. E12) and applicable EIA procedures.
- The Environmental Impact Assessment Procedures and Charges Regulations, S.I. No. 109 of 2021, should be checked alongside current official guidance and project-specific directions.
- NESREA develops and enforces National Environmental Regulations and administers relevant environmental permits. Its requirements are tracked as complementary, activity-specific obligations; NESREA permits are not represented as substitutes for FMEnv EIA approval.
- State environmental, planning and sector-regulator obligations must be identified based on project location and activity.
- IFC Performance Standards (2012) are included as a lender framework reference. The applicable DFI's current environmental and social framework, financing documents and project-specific requirements take precedence where they differ. Applicability of each standard must be assessed rather than assumed.

Official references:
- Federal Ministry of Environment — Environmental Assessment Department: https://ead.gov.ng/environmental-impact-assessment-division/
- Environmental Impact Assessment Act: https://nesrea.gov.ng/wp-content/uploads/2025/09/EIA-ACT.pdf
- NESREA Laws & Regulations: https://nesrea.gov.ng/laws-regulations/
- NESREA Permits: https://nesrea.gov.ng/permits/
- IFC Performance Standards: https://www.ifc.org/en/insights-reports/2012/ifc-performance-standards

## Local setup
1. Install Node.js 20+ and PostgreSQL.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and a strong `AUTH_SECRET`.
3. Install dependencies: `npm ci`.
4. Generate Prisma Client: `npx prisma generate`.
5. Apply migrations: `npm run db:migrate`.
6. Start: `npm run dev`.

## Important limitations
- PhaseOne is an assessment workflow and report-assembly tool, not a regulator portal or automatic compliance certification system.
- It does not determine statutory screening category, approve a Terms of Reference, grant permits, establish lender compliance or replace required specialist field studies.
- Current legislation, regulations, permit applicability, sectoral guidance and lender frameworks must be verified for each project at the time of use.
- All technical findings, impact significance, mitigation commitments and report conclusions require qualified professional review and approval.
- Report export currently uses browser print-to-PDF; server-side PDF generation is not included.
