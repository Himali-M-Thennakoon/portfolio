export type CourtZoneId = "profile" | "training" | "projects" | "career" | "practice" | "contact";

export interface SocialLink {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  summary: string;
  location: string;
  email: string;
  linkedin: string;
  github: string;
  cvPath: string;
  education: string[];
  objectives: string[];
  athletics: string[];
  leadership: string[];
  certifications: string[];
  languages: string[];
}

export interface Skill {
  name: string;
  category: "Testing" | "Automation" | "API" | "Performance" | "Tools" | "Methodology";
  description: string;
  group?: string;
  projectNames?: string[];
}

export interface Project {
  name: string;
  type: "Academic" | "Professional" | "Case study";
  description: string;
  responsibilities: string[];
  risks?: string[];
  tools: string[];
  outcome: string;
  href?: string;
  evidenceLabel?: string;
  evidenceUrl?: string;
}

export interface Experience {
  role: string;
  organization: string;
  period: string;
  summary: string;
  responsibilities: string[];
}

export interface ChallengeOption {
  id: string;
  label: string;
  isDefect: boolean;
}

export interface Challenge {
  id: string;
  category: string;
  scenario: string;
  expected: string;
  options: ChallengeOption[];
  explanation: string;
}

export interface CourtZone {
  id: CourtZoneId;
  number: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
}
