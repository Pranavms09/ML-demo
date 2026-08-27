import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FlowerAI — Identify Any Flower Instantly",
  description:
    "Upload a photo and let AI identify the flower species in seconds. FlowerAI uses a deep learning CNN to classify daisies, dandelions, roses, sunflowers, and tulips with high accuracy.",
  keywords: ["flower", "AI", "classification", "machine learning", "image recognition"],
  openGraph: {
    title: "FlowerAI — Identify Any Flower Instantly",
    description: "AI-powered flower species identification. Upload an image and get instant results.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
