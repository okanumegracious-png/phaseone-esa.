# PhaseOne

Phase I Environmental Site Assessment (ESA) report assembly scaffold.

## Stack
- Next.js 15.1 / React 19 / TypeScript
- Tailwind CSS
- Prisma 6 / PostgreSQL
- Auth.js credentials authentication

## Local setup
1. Install Node.js 20+ and PostgreSQL.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and a strong `AUTH_SECRET`.
3. Install dependencies: `npm install`.
4. Generate Prisma client and sync schema: `npx prisma generate && npm run db:push`.
5. Seed demo data: `npm run db:seed`.
6. Start: `npm run dev`.

Demo login: `demo@phaseone.local` / `demo1234`.

## Included workflow
- Organisation-scoped site intake and site workspace.
- Reconnaissance photo capture with station labels and optional GPS coordinates.
- Historical / regulatory record capture with attachments.
- Automatic photo numbering and appendix exhibit index.
- Report draft page with browser print-to-PDF.

## Important limitations
- Local uploads are written to `public/uploads`; this is for development only. Use private object storage (S3/R2) and signed access for production.
- PDF output uses browser print. Server-side PDF generation is not included.
- There is no AI assessment, regulatory research automation, or environmental determination engine.
- This is a report-assembly foundation, not a complete Phase I ESA assessment system. A qualified Environmental Professional must review and sign all reports.
- Demo credentials are public in source; change/remove them before any deployment.
