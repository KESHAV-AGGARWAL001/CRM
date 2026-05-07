import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import { ToasterProvider } from "@/providers/toaster-provider";
import { CookieConsent } from "@/components/shared/cookie-consent";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://brokerhub.app"),
  title: {
    default: "BrokerHub — CRM for Indian Property Brokers",
    template: "%s | BrokerHub",
  },
  description:
    "India's leading property CRM for modern brokerages. Manage leads, properties, agents, and commissions — all in one platform.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "BrokerHub",
    title: "BrokerHub — CRM for Indian Property Brokers",
    description:
      "India's leading property CRM for modern brokerages. Manage leads, properties, agents, and commissions.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BrokerHub — CRM for Indian Property Brokers",
    description:
      "India's leading property CRM for modern brokerages.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <ToasterProvider />
          <CookieConsent />
        </ThemeProvider>
      </body>
    </html>
  );
}
