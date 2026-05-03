import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Villa El Dantess — Puerto Princesa City",
  description: "Book your stay at Villa El Dantess, Puerto Princesa City's premier villa experience.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  );
}
