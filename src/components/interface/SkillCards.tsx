"use client";

import { usePortfolioContent } from "@/store/portfolio.store";

export default function SkillCards({ onProject }: { onProject: (name: string) => void }) {
  const { skills, projects } = usePortfolioContent((state) => state.content);
  const groups = new Map<string, typeof skills>();
  for (const skill of skills) {
    const group = skill.group || skill.category;
    const entries = groups.get(group) ?? [];
    entries.push(skill);
    groups.set(group, entries);
  }
  if (!skills.length) return <p className="empty-state">Skills coming soon.</p>;

  return (
    <div className="client-card-grid">
      {[...groups].map(([group, entries], index) => (
        <details key={group} className="client-card" open={index === 0}>
          <summary>{group}</summary>
          {entries.map((skill, position) => {
            const linked = projects.filter((project) => skill.projectNames?.includes(project.name));
            return (
              <article key={position} className="skill-detail">
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
                {linked.length > 0 && (
                  <div className="client-links">
                    {linked.map((project, projectIndex) => <button type="button" key={projectIndex} onClick={() => onProject(project.name)}>{project.name}</button>)}
                  </div>
                )}
              </article>
            );
          })}
        </details>
      ))}
    </div>
  );
}
