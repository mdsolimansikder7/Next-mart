import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Nextmart — Good ideas deserve good tools",
    template: "%s — Nextmart",
  },
  description: "Thoughtfully made digital goods for the next good thing. Discover templates, UI kits, illustrations, and more from independent creators.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
        <Toaster position="top-center" toastOptions={{ duration: 2600 }} />
      </body>
    </html>
  );
}
