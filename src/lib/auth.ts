import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { jwt } from "better-auth/plugins";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [jwt()],
  user: {
    additionalFields: {
      role: {
        type: "string",
        input: false,
        defaultValue: "admin",
      },
      status: {
        type: "string",
        input: false,
        defaultValue: "active",
      },
      phone: { type: "string", required: false },
      department: { type: "string", required: false },
      designation: { type: "string", required: false },
      employeeCode: { type: "string", required: false },
      lastLoginAt: { type: "date", required: false },
    },
  },
});