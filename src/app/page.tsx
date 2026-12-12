import { load } from "@/data/server";
import PortfolioShell from "@/components/interface/PortfolioShell";
export default async function Home() {
  const data = await load();
  const p = data.profile;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: p.name,
            jobTitle: p.title,
            sameAs: [p.linkedin, p.github].filter(Boolean),
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <PortfolioShell initial={data} />
    </>
  );
}
