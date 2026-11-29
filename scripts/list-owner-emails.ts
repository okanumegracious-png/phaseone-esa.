import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: { email: true, role: true, org: { select: { name: true } } },
    orderBy: { email: "asc" },
  });
  console.log(users.length
    ? users.map((user) => `${user.email} | ${user.role} | ${user.org.name}`).join("\n")
    : "No user accounts exist.");
}

main()
  .catch((error) => {
    console.error("Account lookup failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
