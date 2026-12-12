import portfolio from "./portfolio.json";
import type { Experience, Profile, Project, Skill } from "@/types/portfolio";

export interface PortfolioContent {
  profile: Profile;
  skills: Skill[];
  projects: Project[];
  experiences: Experience[];
}

type Field = { key: string; label: string; kind?: "list" | "description" | "link"; choices?: string[] };

export const portfolioFields = {
  profile: [
    { key: "name", label: "Name" }, { key: "title", label: "Professional title" },
    { key: "tagline", label: "Tagline" }, { key: "summary", label: "Summary", kind: "description" },
    { key: "location", label: "Location" }, { key: "email", label: "Email address" },
    { key: "linkedin", label: "LinkedIn URL", kind: "link" }, { key: "github", label: "GitHub URL", kind: "link" },
    { key: "cvPath", label: "CV URL or local path", kind: "link" },
    { key: "education", label: "Education", kind: "list" }, { key: "objectives", label: "Professional objectives", kind: "list" },
    { key: "athletics", label: "Volleyball and athletics", kind: "list" }, { key: "leadership", label: "Leadership", kind: "list" },
    { key: "certifications", label: "Courses and certifications", kind: "list" }, { key: "languages", label: "Languages", kind: "list" },
  ],
  skills: [
    { key: "name", label: "Skill name" },
    { key: "category", label: "Category", choices: ["Testing", "Automation", "API", "Performance", "Tools", "Methodology"] },
    { key: "description", label: "Description", kind: "description" },
    { key: "group", label: "Skill group" }, { key: "projectNames", label: "Linked project names", kind: "list" },
  ],
  projects: [
    { key: "name", label: "Project name" },
    { key: "type", label: "Project type", choices: ["Academic", "Professional", "Case study"] },
    { key: "description", label: "Description", kind: "description" },
    { key: "responsibilities", label: "Responsibilities", kind: "list" }, { key: "risks", label: "Risks tested", kind: "list" },
    { key: "tools", label: "Tools", kind: "list" }, { key: "outcome", label: "Outcome", kind: "description" },
    { key: "href", label: "Project link", kind: "link" },
    { key: "evidenceLabel", label: "Evidence link label" }, { key: "evidenceUrl", label: "Evidence URL", kind: "link" },
  ],
  experiences: [
    { key: "role", label: "Role" }, { key: "organization", label: "Organization" },
    { key: "period", label: "Period" }, { key: "summary", label: "Summary", kind: "description" },
    { key: "responsibilities", label: "Responsibilities", kind: "list" },
  ],
} satisfies Record<keyof PortfolioContent, Field[]>;

export type PortfolioField = Field;
export type EditableRecord = Record<string, string | string[]>;

function readRecord(value: unknown, fields: Field[]): EditableRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Each entry must be a JSON object.");
  const source = value as Record<string, unknown>;

  return Object.fromEntries(fields.map(({ key, label, kind, choices }) => {
    const fieldValue = source[key] ?? (kind === "list" ? [] : choices?.[0] ?? "");
    if (kind === "list") {
      if (!Array.isArray(fieldValue) || !fieldValue.every((item) => typeof item === "string")) {
        throw new Error(`${label} must be a list of text values.`);
      }
      return [key, fieldValue.map((item: string) => item.trim()).filter(Boolean)];
    }
    if (typeof fieldValue !== "string" || (choices && !choices.includes(fieldValue))) {
      throw new Error(`Invalid value for ${label}.`);
    }
    const text = fieldValue.trim();
    if (kind === "link" && text) {
      const isRelative = key === "cvPath" && /^\/(?![/\\])/.test(text);
      if (!isRelative && !/^https?:\/\/[^\s/\\]+/i.test(text)) {
        throw new Error(`${label} needs an HTTP or HTTPS link${key === "cvPath" ? " or a path starting with /" : ""}.`);
      }
    }
    return [key, text];
  }));
}

export function readPortfolio(value: unknown): PortfolioContent {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Choose a portfolio JSON file.");
  const source = value as Record<string, unknown>;
  const readList = (key: "skills" | "projects" | "experiences") => {
    const entries = source[key];
    if (!Array.isArray(entries)) throw new Error(`${key} must be a JSON list.`);
    return entries.map((item) => readRecord(item, portfolioFields[key]));
  };
  return {
    profile: readRecord(source.profile, portfolioFields.profile),
    skills: readList("skills"),
    projects: readList("projects"),
    experiences: readList("experiences"),
  } as unknown as PortfolioContent;
}

export const defaultPortfolio = readPortfolio(portfolio);
