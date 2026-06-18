import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EPN Lead Finder — Find Better Business Leads Without Guesswork",
  description:
    "Discover, organize, score, and export publicly available U.S. business leads ethically and legally.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
