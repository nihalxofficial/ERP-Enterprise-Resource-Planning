import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getUserSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user;
}

export async function getToken(): Promise<string | null> {
  const token = await auth.api.getToken({
    headers: await headers(),
  });

  return token?.token ?? null;
}

export async function requireUser() {
  const user = await getUserSession();

  if (!user) {
    redirect("/auth/login");
  }

  return user;
}

export async function requireRole(role: string) {
  const user = await requireUser();

  if (user.role !== role) {
    redirect("/unauthorized");
  }

  return user;
}