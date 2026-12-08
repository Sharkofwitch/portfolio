import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "@/styles/social-interactions.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthProvider from "@/components/AuthProvider";
import ToastProvider from "@/components/ToastProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import PageTransition from "@/components/PageTransition";
import { AUTHOR_NAME, SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({ subsets: ["latin"] });

const siteDescription =
  "Photographs paired with poems by Jakob Szarkowicz — modern nostalgia through iPhone captures, analog film, and the Leica T.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s — Jakob Szarkowicz Photography",
  },
  description: siteDescription,
  keywords: [
    "Jakob Szarkowicz",
    "photography",
    "poems",
    "analog film",
    "Leica T",
    "modern nostalgia",
    "photo portfolio",
  ],
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  creator: AUTHOR_NAME,
  publisher: AUTHOR_NAME,
  category: "photography",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: siteDescription,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/camera-favicon.svg", type: "image/svg+xml" },
      { url: "/camera-favicon-32.svg", sizes: "32x32", type: "image/svg+xml" },
    ],
    apple: [{ url: "/camera-favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.className} dark`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen flex flex-col overflow-x-hidden"
        suppressHydrationWarning
      >
        <AuthProvider>
          <ErrorBoundary>
            <ToastProvider>
              {!children?.toString().includes("/admin") && <Header />}
              <PageTransition>
                <main
                  className={`flex-grow ${!children?.toString().includes("/admin") ? "pt-16 md:pt-20" : ""}`}
                >
                  <ErrorBoundary>{children}</ErrorBoundary>
                </main>
              </PageTransition>
              {!children?.toString().includes("/admin") && <Footer />}
              <Analytics />
            </ToastProvider>
          </ErrorBoundary>
        </AuthProvider>
      </body>
    </html>
  );
}
