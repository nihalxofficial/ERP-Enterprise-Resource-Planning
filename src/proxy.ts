import { NextResponse, type NextRequest } from "next/server";
import { getUserSession } from "@/lib/core/session";

export async function proxy(request: NextRequest) {
  const user = await getUserSession(request.headers);

  if (user) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/auth/login", request.url));
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/orders/:path*",
    "/products/:path*",
    "/customers/:path*",
    "/courier/:path*",
    "/accounts/:path*",
    "/reports/:path*",
    "/employees/:path*",
    "/settings/:path*",
  ],
};
