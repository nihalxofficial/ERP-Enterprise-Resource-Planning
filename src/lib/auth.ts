import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { jwt } from "better-auth/plugins";
import { expo } from "@better-auth/expo";
import { prisma } from "@/lib/prisma";
import { getAppSettings } from "@/lib/settings/app-settings";
import { sendPasswordResetEmail } from "@/lib/mail";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    "erpapp://",
    ...(process.env.NODE_ENV === "development"
      ? ["http://localhost:8081", "http://127.0.0.1:8081", "http://192.168.0.103:8081"]
      : []),
  ],
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    sendResetPassword: async ({ user, url }) => {
      const settings = await getAppSettings();
      await sendPasswordResetEmail({
        to: user.email,
        url,
        appName: settings.appName,
        slogan: settings.slogan,
        phone: settings.phone,
        email: settings.email,
        address: settings.address,
        copyright: settings.copyright,
      });
    },
  },
  plugins: [jwt(), expo()],
  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          await prisma.user.update({
            where: { id: session.userId },
            data: { lastLoginAt: new Date() },
          });
        },
      },
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        input: false,
        defaultValue: "user",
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