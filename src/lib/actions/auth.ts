"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  hashPassword,
  checkPassword,
  createSession,
  destroySession,
} from "@/lib/auth";

export type ActionState = { error?: string } | undefined;

function cleanEmail(v: FormDataEntryValue | null): string {
  return String(v || "").trim().toLowerCase();
}

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") || "").trim();
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");

  if (!name || !email || !password) return { error: "All fields are required." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with that email already exists. Try logging in." };

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(password) },
  });
  await createSession(user.id);
  redirect("/portal");
}

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    return { error: "Incorrect email or password." };
  }
  await createSession(user.id);
  redirect(user.role === "ADMIN" ? "/admin" : "/portal");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/");
}
