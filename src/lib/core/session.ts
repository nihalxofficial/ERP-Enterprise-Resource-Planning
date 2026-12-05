import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getUserSession(requestHeaders?: Headers) {
  const session = await auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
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

export async function requireAuth(...roles: string[]) {
  const user = await requireUser();

  if (roles.length > 0 && !roles.includes(user.role)) {
    redirect("/unauthorized");
  }

  return user;
}

export async function requireRole(role: string) {
  return requireAuth(role);
}