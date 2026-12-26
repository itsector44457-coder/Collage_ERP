"use server";

import { redirect } from "next/navigation";
import { createSession, findDemoAccount, ROLE_HOME } from "@/lib/auth";

export async function loginAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const account = findDemoAccount(email, password);
  if (!account) {
    redirect(`/login?error=invalid&email=${encodeURIComponent(email)}`);
  }

  await createSession({
    role: account.role,
    id: account.id,
    name: account.name,
    email: account.email,
    designation: account.designation,
  });

  redirect(ROLE_HOME[account.role]);
}
