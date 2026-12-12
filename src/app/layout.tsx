import type { Metadata } from "next";
import portfolio from "@/data/portfolio.json";
import "./globals.css";

export const metadata: Metadata = {
  title: [portfolio.profile.name, portfolio.profile.title].filter(Boolean).join(" | "),
  description: portfolio.profile.summary,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
