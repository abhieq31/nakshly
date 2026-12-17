import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/header";
import { ServiceWorker } from "@/components/sw-register";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Nakshly — Homes for sale and rent across India", template: "%s | Nakshly" },
  description: "Homes for sale and rent across India, on a map, with price history, a comparable-sales estimate, and links to state land records.",
  openGraph: { siteName: "Nakshly", type: "website", locale: "en_IN" },
  appleWebApp: { capable: true, title: "Nakshly", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#3b3fd8" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:shadow">Skip to content</a>
        <Header />
        {/* Pages centre themselves with mx-auto; w-full stops them shrinking to content width on phones. */}
        <div id="content" className="flex flex-1 flex-col *:w-full">{children}</div>
        <ServiceWorker />
      </body>
    </html>
  );
}
