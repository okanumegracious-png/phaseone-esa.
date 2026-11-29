import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_OWNER_PASSWORD;
  const name = process.env.SEED_OWNER_NAME?.trim();
  const orgName = process.env.SEED_ORG_NAME?.trim();

  if (!email || !password || password.length < 12 || !name || !orgName) {
    throw new Error(
      "Set SEED_OWNER_EMAIL, SEED_OWNER_PASSWORD (at least 12 characters), SEED_OWNER_NAME, and SEED_ORG_NAME before running the seed."
    );
  }

  let org = await prisma.org.findFirst({ where: { name: orgName } });
  if (!org) {
    org = await prisma.org.create({ data: { name: orgName } });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { orgId: org.id, passwordHash, name, role: "OWNER" },
    create: { orgId: org.id, email, passwordHash, name, role: "OWNER" },
  });

  console.log(`Initial owner account is ready for ${email}.`);
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
