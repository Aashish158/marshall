import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AtelierProvider } from "@/lib/context/AtelierContext";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Preloader } from "@/components/animations/Preloader";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { GlobalDrawers } from "@/components/navigation/GlobalDrawers";
import { SiteFooter } from "@/components/layout/SiteFooter";

const cormorant = localFont({
  src: [
    {
      path: "./fonts/cormorant-normal.woff2",
      weight: "300 600",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-italic.woff2",
      weight: "300 600",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = localFont({
  src: [
    {
      path: "./fonts/jost-normal.woff2",
      weight: "300 500",
      style: "normal",
    },
  ],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MARSHALL MARSALA — Luxury Bridal Couture",
    template: "%s | MARSHALL MARSALA",
  },
  description:
    "Marshall Marsala is a luxury bridal couture house celebrating heirloom zardozi embroidery, fine handwoven silks, and bespoke bridal silhouettes.",
  openGraph: {
    title: "MARSHALL MARSALA — Luxury Bridal Couture",
    description:
      "Elegance, woven into every detail. Explore bespoke bridal lehengas, designer sarees, and ceremonial couture.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F8F4ED] text-[#242020] antialiased flex flex-col"
      >
        <AtelierProvider>
          <SmoothScroll />
          <Preloader />
          <SiteHeader />
          <GlobalDrawers />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </AtelierProvider>
      </body>
    </html>
  );
}
