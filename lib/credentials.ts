import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";

const CredentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function authorizeCredentials(credentials: unknown) {
  const parsed = CredentialsSchema.safeParse(credentials);
  if (!parsed.success) return null;

  const email = parsed.data.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    orgId: user.orgId,
    role: user.role,
  };
}
