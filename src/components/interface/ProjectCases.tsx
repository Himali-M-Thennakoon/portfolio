"use client";

import { useEffect, useRef } from "react";
import { usePortfolioContent } from "@/store/portfolio.store";
import ProjectInquiry from "./ProjectInquiry";

export default function ProjectCases({ selection }: { selection?: { name: string } | null }) {
  const { profile, projects } = usePortfolioContent((state) => state.content);
  const selected = useRef<HTMLDetailsElement>(null);
  const selectedIndex = selection ? projects.findIndex((project) => project.name === selection.name) : -1;

  useEffect(() => {
    const details = selected.current;
    if (!selection || !details) return;
    details.open = true;
    const frame = requestAnimationFrame(() => {
      details.querySelector("summary")?.focus({ preventScroll: true });
      details.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [selection, selectedIndex]);

  if (projects.length === 0) return <p className="empty-state">Project case studies coming soon.</p>;

  return (
    <div className="client-card-grid">
      {projects.map((project, index) => (
        <details className="client-card project-case" key={index} ref={index === selectedIndex ? selected : undefined}>
          <summary>{project.name}<small>{project.type}</small></summary>
          <h3>Project overview</h3>
          <p>{project.description}</p>
          {project.responsibilities.length > 0 && (
            <><h3>My contribution</h3><ul>{project.responsibilities.map((item, index) => <li key={index}>{item}</li>)}</ul></>
          )}
          {!!project.risks?.length && (
            <><h3>Risks tested</h3><ul>{project.risks.map((risk, index) => <li key={index}>{risk}</li>)}</ul></>
          )}
          {project.tools.length > 0 && <><h3>Tools</h3><p>{project.tools.join(", ")}</p></>}
          {project.outcome && <><h3>Outcome</h3><p>{project.outcome}</p></>}
          {project.href && <p><a href={project.href} target="_blank" rel="noreferrer">View project (opens in a new tab)</a></p>}
          {project.evidenceUrl && (
            <><h3>Evidence</h3><a href={project.evidenceUrl} target="_blank" rel="noreferrer">{project.evidenceLabel || "View evidence"} (opens in a new tab)</a></>
          )}
          <ProjectInquiry email={profile.email} project={project.name} />
        </details>
      ))}
    </div>
  );
}
