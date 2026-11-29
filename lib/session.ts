import { redirect } from "next/navigation";
import { auth } from "@/auth";
export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return { userId: session.user.id, orgId: session.user.orgId, role: session.user.role };
}
