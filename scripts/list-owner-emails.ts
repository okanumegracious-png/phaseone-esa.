import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const owners = await prisma.user.findMany({
    where: { role: "OWNER" },
    select: { email: true },
    orderBy: { email: "asc" },
  });
  console.log(owners.length ? owners.map((user) => user.email).join("\n") : "No owner accounts exist.");
}

main()
  .catch((error) => {
    console.error("Owner account lookup failed:", error instanceof Error ? error.message : "Unknown error");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
