"use client";

import { useState } from "react";
import { ArrowRight, Download, Mail } from "lucide-react";
import { usePortfolioContent } from "@/store/portfolio.store";
import ProjectCases from "@/components/interface/ProjectCases";
import ProfileFacts from "@/components/interface/ProfileFacts";
import ExperienceCards from "@/components/interface/ExperienceCards";
import SkillCards from "@/components/interface/SkillCards";
import ProjectInquiry from "@/components/interface/ProjectInquiry";

interface ProfessionalViewProps {
  onSwitchMode: () => void;
  courtUnavailable: boolean;
  onEdit: () => void;
}

export default function ProfessionalView({ onSwitchMode, courtUnavailable, onEdit }: ProfessionalViewProps) {
  const profile = usePortfolioContent((state) => state.content.profile);
  const [selection, setSelection] = useState<{ name: string } | null>(null);
  return (
    <main className="professional-shell">
      <header className="professional-nav">
        <a href="#top" className="brand">TQ<span>/QA</span></a>
        <nav aria-label="Professional sections">
          <a href="#about">About</a><a href="#skills">Skills</a><a href="#experience">Experience</a><a href="#projects">Projects</a><a href="#contact">Contact</a>
        </nav>
        <div className="professional-actions">
          <button onClick={onEdit}>Edit portfolio</button>
          <button onClick={onSwitchMode}>{courtUnavailable ? "Retry 3D Court" : "Enter 3D Court"}</button>
        </div>
      </header>
      {courtUnavailable && <p className="court-unavailable" role="status">The 3D Court couldn’t load. You can retry it or explore the portfolio below.</p>}
      <section id="top" className="professional-hero">
        <div>
          <p className="eyebrow">{profile.title}</p>
          <h1>{profile.name}</h1>
          <p className="hero-tagline">{profile.tagline}</p>
          <p className="hero-summary">{profile.summary}</p>
          <div className="hero-actions">
            <a className="primary-button" href="#projects">View Work</a>
            {(profile.email || profile.linkedin || profile.github) && <a className="secondary-button" href="#contact"><Mail size={16} /> Contact</a>}
            {profile.cvPath && <a className="secondary-button" href={profile.cvPath} download><Download size={16} /> Download CV</a>}
          </div>
        </div>
        <div className="court-mark" aria-hidden="true"><div>QA</div></div>
      </section>
      <section id="about" className="pro-section">
        <p className="section-number">01 / ABOUT</p><h2>Precision in every release.</h2>
        <p>{profile.summary}</p>
        {profile.location && <p>{profile.location}</p>}
        <ProfileFacts profile={profile} />
      </section>
      <section id="skills" className="pro-section">
        <p className="section-number">02 / EXPERTISE</p><h2>Testing capabilities</h2>
        <SkillCards onProject={(name) => setSelection({ name })} />
      </section>
      <section id="experience" className="pro-section">
        <p className="section-number">03 / EXPERIENCE</p><h2>Career timeline</h2>
        <ExperienceCards />
      </section>
      <section id="projects" className="pro-section">
        <p className="section-number">04 / PROJECTS</p><h2>Selected work</h2>
        <ProjectCases selection={selection} />
      </section>
      <section id="contact" className="pro-contact">
        <p className="section-number">05 / CONNECT</p><h2>Let&apos;s raise the quality bar.</h2>
        <div>
          {!profile.email && !profile.linkedin && !profile.github && !profile.cvPath && <p>Contact details coming soon.</p>}
          {profile.email && <a href={`mailto:${profile.email}`}><Mail size={18} /> {profile.email}</a>}
          {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowRight size={16} /></a>}
          {profile.cvPath && <a href={profile.cvPath} download><Download size={16} /> Download CV</a>}
          {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowRight size={16} /></a>}
        </div>
        <ProjectInquiry email={profile.email} />
      </section>
    </main>
  );
}
