import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pixel Content Discovery Quest",
  description: "A cozy, game-like content discovery experience",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* Allow scrolling (no overflow-hidden on body) */}
      <body className={`${geistSans.variable} ${geistMono.variable} relative min-h-screen`}>
        {/* 🌈 WORLD BACKGROUND (fixed, behind everything) */}
        <div className="pointer-events-none fixed inset-0 z-0">
          <div className="bg-sky2" />
          <div className="bg-sun" />
          <div className="bg-clouds2" />
          <div className="bg-hills2" />
          <div className="bg-grass2" />
          <div className="bg-grain" />
        </div>

        {/* 🧩 GAME CONTENT */}
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
