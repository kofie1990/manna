import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import DiscountLoader from "@/components/DiscountLoader";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manna Beach Resort",
  description: "Experience the tactile luxury and immersive atmosphere at Manna Beach Resort. Browse our menus and order seamlessly from anywhere on the resort.",
  icons: {
    icon: "/Beach-logo-2-black.png",
    apple: "/Beach-logo-2-black.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} antialiased`}
      >
        <LenisProvider>
          <DiscountLoader />
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}
