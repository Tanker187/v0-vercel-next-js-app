/**
 * @fileoverview Root Layout for v0 Next.js Generative Studio
 * @author Shannon Joy Fletcher
 *
 * I structured this layout for low-overhead server/client hydration on Vercel.
 */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "v0 Vercel Next.js Studio | Replicate & Supabase",
  description: "Full-stack Next.js 15 generative image and UI studio backed by Replicate and Supabase."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
