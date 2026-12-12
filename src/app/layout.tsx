import { load } from "@/data/server";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/700.css";
import "./globals.css";
export async function generateMetadata() {
  const { profile: p } = await load();
  const title = p.name + " | " + p.title;
  return {
    title,
    description: p.summary,
    openGraph: { title, description: p.summary },
  };
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
