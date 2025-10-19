import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gold Matrix Background",
  description: "A golden Matrix rain background effect",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        {children}
      </body>
    </html>
  );
}
