"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const SignupInput = z.object({
  organizationName: z.string().trim().min(2, "Enter your organisation name.").max(120),
  fullName: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid work email address.").max(254),
  password: z.string().min(12, "Use at least 12 characters for your password.").max(128),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  message: "Your passwords do not match.",
  path: ["confirmPassword"],
});

export async function signup(_previous: string | null, formData: FormData) {
  const parsed = SignupInput.safeParse({
    organizationName: formData.get("organizationName"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Check the information and try again.";

  const { organizationName, fullName, password } = parsed.data;
  const email = parsed.data.email.toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await prisma.org.create({
      data: {
        name: organizationName,
        users: {
          create: {
            email,
            name: fullName,
            passwordHash,
            role: "OWNER",
          },
        },
      },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return "An account with this email already exists. Sign in instead.";
    }
    throw error;
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/welcome" });
  } catch (error) {
    if (error instanceof AuthError) return "Your workspace was created. Please sign in with your new account.";
    throw error;
  }

  return null;
}
