
import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { Chatbot } from "@/components/Chatbot";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LifeLink — Blood Donation Network",
  description:
    "Connecting blood donors with people in need across Bangladesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        inter.variable,
        manrope.variable
      )}
    >
      <body className="font-sans">
        <ThemeProvider>
          <Navbar />

          <main>{children}</main>

          <Footer />

          <Chatbot />

          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
