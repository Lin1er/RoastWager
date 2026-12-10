import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Analytics from "./components/Analytics";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading", weight: ["500", "700"], display: "swap" });

const title = "RoastWager · Put money on your hot takes";
const description =
  "Post an opinion, people stake USDC on Agree or Nah, and after 24 hours the bigger side wins the other side's pool. Live on Monad testnet.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://roast-wager.vercel.app"),
  title,
  description,
  openGraph: { title, description, type: "website", images: [{ url: "/og.png", width: 1500, height: 500 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/favicon/site.webmanifest",
};

export const viewport: Viewport = { themeColor: "#121015" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
