import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.INITIAL_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_OWNER_PASSWORD;
  const organizationName = process.env.INITIAL_ORG_NAME?.trim();
  const displayName = process.env.INITIAL_OWNER_NAME?.trim() || "PhaseOne Owner";

  if (!email || !password || password.length < 12 || !organizationName) {
    throw new Error("Set INITIAL_OWNER_EMAIL, INITIAL_OWNER_PASSWORD (at least 12 characters), and INITIAL_ORG_NAME.");
  }

  const existingUsers = await prisma.user.count();
  if (existingUsers !== 0) {
    throw new Error("Initial owner setup is restricted to an empty user database. No account was created.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const recheck = await tx.user.count();
    if (recheck !== 0) {
      throw new Error("A user account appeared during setup. No account was created.");
    }
    await tx.org.create({
      data: {
        name: organizationName,
        users: {
          create: {
            email,
            passwordHash,
            name: displayName,
            role: Role.OWNER,
          },
        },
      },
    });
  });

  console.log("Initial PhaseOne organisation and OWNER account created successfully.");
}

main()
  .catch((error) => {
    console.error("Initial owner provisioning failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
