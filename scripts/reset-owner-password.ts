import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.RESET_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.RESET_ADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    throw new Error("Set RESET_ADMIN_EMAIL and RESET_ADMIN_PASSWORD (at least 12 characters).");
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (!user || user.role !== "OWNER") {
    throw new Error("No matching owner account was found. No account was changed.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  console.log("Administrator password updated successfully.");
}

main()
  .catch((error) => {
    console.error("Administrator password reset failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
