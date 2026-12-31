import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import erpLogo from "@/assets/erp-logo.png";
import { getAppSettings, getSiteSlug } from "@/lib/settings/app-settings";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { appName, slogan, description, logoUrl } = await getAppSettings();
  const title = `${appName} — ${slogan || "Operations Suite"}`;
  return {
    title,
    description,
    applicationName: appName,
    openGraph: {
      title,
      description,
      siteName: appName,
    },
    icons: { icon: logoUrl?.trim() || erpLogo.src },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getAppSettings();
  const siteSlug = getSiteSlug(settings);
  return (
    <html
      lang="en"
      data-site-slug={siteSlug}
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 font-sans">
        <ToastContainer position="top-right" autoClose={2200} theme="light" />
        {children}
      </body>
    </html>
  );
}