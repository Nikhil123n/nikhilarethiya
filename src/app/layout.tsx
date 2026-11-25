import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import {
  Kalam,
  Patrick_Hand,
  Patrick_Hand_SC,
  Permanent_Marker,
  Space_Grotesk,
} from "next/font/google";
import { siteConfig } from "@/data";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./styles/foundation-premium.css";
import "./styles/opening-premium.css";
import "./styles/projects-premium.css";
import "./styles/chapters-premium.css";
import "./styles/editorial-premium.css";
import "./styles/navigation-workbench.css";
import "./styles/experience-polished.css";
import "./styles/hand-drawn.css";
import "./styles/first-screen.css";

const kalam = Kalam({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-kalam",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-patrick-hand",
  display: "swap",
});

const patrickHandSc = Patrick_Hand_SC({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-patrick-hand-sc",
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-permanent-marker",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const fontVariables = [
  kalam.variable,
  patrickHand.variable,
  patrickHandSc.variable,
  permanentMarker.variable,
  spaceGrotesk.variable,
].join(" ");

export const metadata: Metadata = {
  // Social cards need absolute image URLs; override with PUBLIC_SITE_URL on another domain.
  metadataBase: new URL(process.env.PUBLIC_SITE_URL || "https://nikhilarethiya.vercel.app"),
  title: siteConfig.title,
  description: siteConfig.description,
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8EFE3",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
      <GoogleAnalytics gaId="G-JG1Z97Y7FE" />
    </html>
  );
}
