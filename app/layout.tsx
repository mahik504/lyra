import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-display",
});

const instrument = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-instrument-face",
});

export const metadata: Metadata = {
  title: "LYRA",
  description:
    "Local-first personal AI operator — crimson Screen 1 glass, Orchestra Brain, provider-neutral models.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050609",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${instrument.variable}`}>
      <body>{children}</body>
    </html>
  );
}
