import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Steady V2 — Meet someone worth leaving the house for",
  description: "Browse fictional profiles, try matching and messaging, and explore blocking and reporting in this private dating app prototype.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
