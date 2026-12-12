"use client";

import { useState } from "react";
import type { RallyTouch, TouchAction } from "@/data/volleyball-rally";
import { usePortfolioContent } from "@/store/portfolio.store";
import type { CourtZoneId } from "@/types/portfolio";

const actions: Record<TouchAction, string> = { Receive: "Forearm pass", Set: "Overhead set", Spike: "Spike" };

export default function RallyHud({ touches, automatic, complete, onDetails, onProject }: {
  touches: RallyTouch[];
  complete: boolean;
  automatic: boolean;
  onDetails: (zone: CourtZoneId) => void;
  onProject: (name: string) => void;
}) {
  const [selected, setSelected] = useState<CourtZoneId | null>(null);
  const { profile, skills, projects, experiences } = usePortfolioContent((state) => state.content);
  const latest = touches.at(-1);
  if (!latest) return null;

  const touch = touches.find(({ player }) => player.id === selected) ?? latest;
  const previews: Record<CourtZoneId, { title: string; detail: string }> = {
    profile: { title: profile.name, detail: profile.athletics[0] || profile.summary || profile.title },
    training: { title: "QA skills", detail: skills.map((skill) => skill.name).join(" · ") || "Skills coming soon." },
    projects: { title: "Selected work", detail: projects.length ? "" : "Project case studies coming soon." },
    career: { title: "Experience", detail: experiences[0]?.role || "Career details coming soon." },
    contact: { title: "Contact", detail: profile.email || profile.location || "Contact details coming soon." },
    practice: { title: "Practice player", detail: "Explore the court through passes, or play a match and time each touch yourself." },
  };
  const preview = previews[touch.player.id];

  return (
    <section className="rally-hud" aria-label="Rally player information">
      <p className="rally-live" role="status">
        {automatic ? `Ball received by ${latest.player.label}` : complete ? "Rally ended" : `Touch ${touches.length} of 3 · ${actions[latest.action]} · ${latest.player.label}`}
      </p>
      {!automatic && <div className="rally-touches" aria-label="Players who touched the ball">
        {touches.map(({ player, action }) => (
          <button type="button" key={player.id} aria-pressed={touch.player.id === player.id}
            onClick={() => setSelected(player.id === latest.player.id ? null : player.id)}>
            {player.number} {actions[action]}
          </button>
        ))}
      </div>}
      <h2>{preview.title}</h2>
      {preview.detail && <p className="rally-preview">{preview.detail}</p>}
      {touch.player.id === "projects" && (
        <div className="client-links">
          {projects.slice(0, 3).map((project, index) => <button type="button" key={index} onClick={() => onProject(project.name)}>{project.name}</button>)}
        </div>
      )}
      {touch.player.id !== "practice" && <button type="button" className="rally-details" onClick={() => onDetails(touch.player.id)}>View {touch.player.shortLabel.toLowerCase()} details</button>}
    </section>
  );
}
