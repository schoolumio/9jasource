import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import { Header, Footer } from "@/components/chrome";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "9jaSource — Nigerian manufacturers marketplace", template: "%s · 9jaSource" },
  description: "Find verified Nigerian manufacturers, compare wholesale prices and request written quotations. Pilot cluster: Aba, Abia State.",
  openGraph: { title: "9jaSource", description: "B2B marketplace for Nigerian manufacturing.", type: "website" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#06231a" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body><Header /><main id="main" tabIndex={-1}>{children}</main><Footer /></body>
    </html>
  );
}
