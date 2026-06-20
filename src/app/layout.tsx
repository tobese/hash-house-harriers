import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { SessionProvider } from "@/components/session-provider";
import { prisma } from "@/lib/prisma";
import { DevToolbar } from "@/components/dev-toolbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hash House Harriers",
  description: "A drinking club with a running problem",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let allUsers: { id: string; name: string | null; email: string | null; isSuperadmin: boolean }[] = [];
  if (process.env.AUTH_DEV_MODE === "true") {
    try {
      allUsers = await prisma.user.findMany({
        select: { id: true, name: true, email: true, isSuperadmin: true },
      });
    } catch {
      // DB not available during static generation
    }
  }

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SessionProvider>
          {process.env.AUTH_DEV_MODE === "true" && <DevToolbar allUsers={allUsers} />}
          <Nav />
          <main className="flex-1">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
