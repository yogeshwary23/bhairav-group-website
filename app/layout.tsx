import { ViewTransition } from "react";
import type { Metadata, Viewport } from "next";
import { Outfit, Geist_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { ViewTransitionGuard } from "@/components/providers/ViewTransitionGuard";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { site } from "@/lib/content";
import "lenis/dist/lenis.css";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description:
    "Bhairav Group — luxury architecture and premium civil construction in Maharashtra, India. Constructions you asked for.",
};

export const viewport: Viewport = {
  themeColor: "#111113",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${geistMono.variable} antialiased`}>
      <body className="bg-charcoal font-sans text-paper">
        {/* Without JS the opening would never lift. */}
        <noscript>
          <style>{".opening{display:none}[data-stage]{visibility:visible!important}"}</style>
        </noscript>
        <ViewTransitionGuard />
        <SmoothScroll>
          <Header />
          <ViewTransition default="page">
            {children}
            <Footer />
          </ViewTransition>
        </SmoothScroll>
      </body>
    </html>
  );
}
