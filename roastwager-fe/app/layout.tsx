import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import ClientShellNoSSR from "./client-shell-no-ssr";
import Analytics from "./components/Analytics";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading", weight: ["500", "700"], display: "swap" });

export const metadata: Metadata = {
  applicationName: "RoastWager",
  title: "RoastWager · Put money on your hot takes",
  description: "Post a hot take, people stake USDC on Agree or Nah, and the bigger side wins the pool. Monad testnet.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "RoastWager",
    statusBarStyle: "black-translucent",
  },

};

export const viewport: Viewport = {
  themeColor: "#121015",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <meta name="talentapp:project_verification" content="fa90d5568a76f3107e764ad113395a534e44cd72536855ce80bcc02b558bd00132e7f24346f8670f0a6e8a4af97586207fd0b29277837447128999158ab6989c"></meta>
      <body className="bg-(--bg-main) text-(--text-main) font-sans">
        <ClientShellNoSSR>{children}</ClientShellNoSSR>
        <Analytics />
      </body>
    </html>
  );
}
