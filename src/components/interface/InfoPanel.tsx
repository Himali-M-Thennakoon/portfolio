"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { usePortfolioContent } from "@/store/portfolio.store";
import ProjectCases from "@/components/interface/ProjectCases";
import ProfileFacts from "@/components/interface/ProfileFacts";
import ExperienceCards from "@/components/interface/ExperienceCards";
import SkillCards from "@/components/interface/SkillCards";
import ProjectInquiry from "@/components/interface/ProjectInquiry";
import { useExperienceStore } from "@/store/experience.store";
import type { CourtZoneId } from "@/types/portfolio";

const titles: Record<CourtZoneId, string> = {
  profile: "Player Profile",
  training: "Training Zone",
  projects: "Match Archive",
  career: "Career Timeline",
  practice: "Practice Player",
  contact: "Team Connect",
};

export default function InfoPanel({ zone, selection, onProject }: {
  zone: CourtZoneId;
  selection: { name: string } | null;
  onProject: (name: string) => void;
}) {
  const profile = usePortfolioContent((state) => state.content.profile);
  const closePanel = useExperienceStore((state) => state.closePanel);
  const panelRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = panelRef.current;
    panel?.showModal();
    return () => panel?.close();
  }, [zone]);

  return (
    <dialog className="info-panel" aria-labelledby="panel-title" ref={panelRef} onCancel={(event) => { event.preventDefault(); closePanel(); }}>
      <button className="close-button" onClick={closePanel} aria-label="Close panel">×</button>
      <p className="eyebrow">QUALITY COURT / {zone.toUpperCase()}</p>
      <h2 id="panel-title">{titles[zone]}</h2>
      {zone === "profile" && (
        <div className="panel-content">
          <h3 className="lead">{profile.name}</h3>
          <p>{profile.title}</p>
          <p>{profile.summary}</p>
          {profile.location && <p>{profile.location}</p>}
          <ProfileFacts profile={profile} />
        </div>
      )}
      {zone === "training" && (
        <div className="panel-content"><SkillCards onProject={onProject} /></div>
      )}
      {zone === "projects" && (
        <div className="panel-content">
          <ProjectCases selection={selection} />
        </div>
      )}
      {zone === "career" && (
        <div className="panel-content">
          <ExperienceCards />
        </div>
      )}
      {zone === "practice" && <p className="panel-content">Watch passes in the tour, or switch to Play volleyball to time each touch yourself.</p>}
      {zone === "contact" && (
        <div className="panel-content contact-content">
          {profile.email ? <a href={`mailto:${profile.email}`}>{profile.email}</a> : <p>Contact details coming soon.</p>}
          {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>}
          {profile.cvPath && <a href={profile.cvPath} download>Download CV</a>}
          <ProjectInquiry email={profile.email} />
        </div>
      )}
      <button className="back-button" onClick={closePanel}><ArrowLeft size={16} /> Back to Court</button>
    </dialog>
  );
}

