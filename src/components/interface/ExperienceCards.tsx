"use client";

import { usePortfolioContent } from "@/store/portfolio.store";

export default function ExperienceCards() {
  const experiences = usePortfolioContent((state) => state.content.experiences);
  if (!experiences.length) return <p className="empty-state">Experience details coming soon.</p>;

  return (
    <div className="client-card-grid">
      {experiences.map((item, index) => (
        <details key={index} className="client-card">
          <summary>{item.role}<small>{[item.organization, item.period].filter(Boolean).join(" · ")}</small></summary>
          <p>{item.summary}</p>
          {item.responsibilities.length > 0 && <ul>{item.responsibilities.map((item, index) => <li key={index}>{item}</li>)}</ul>}
        </details>
      ))}
    </div>
  );
}
