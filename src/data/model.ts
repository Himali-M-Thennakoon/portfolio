import { z } from "zod";
const text = z.string(),
  name = text.trim().min(1),
  list = z.array(text);
const link = text.regex(
  /^(?:https?:\/\/[^\s/\\]+[^\s\\]*|\/(?!\/)[^\s\\]*|)$/i,
);
const color = text.regex(/^#[\da-f]{6}$/i);
const profile = z.strictObject({
  name,
  title: name,
  summary: text,
  tagline: text,
  location: text,
  email: z.email(),
  linkedin: link,
  github: link,
  cvPath: link,
  photo: link,
  education: list,
  objectives: list,
  athletics: list,
  leadership: list,
  certifications: list,
  languages: list,
  social: z.array(z.strictObject({ label: name, href: link })),
});
const project = z.strictObject({
  name,
  type: name,
  description: text,
  responsibilities: list,
  tools: list,
  outcome: text,
  status: text,
  thumbnail: link,
  screenshots: z.array(link),
  objectives: list,
  methodologies: list,
  testingTools: list,
  challenges: list,
  solutions: list,
  github: link,
  href: link,
  documentation: link,
  risks: list.optional(),
  evidenceUrl: link.optional(),
  evidenceLabel: text.optional(),
});
export const schema = z.strictObject({
  profile,
  projects: z.array(project),
  experiences: z.array(
    z.strictObject({
      role: name,
      organization: name,
      summary: text,
      period: text,
      responsibilities: list,
    }),
  ),
  skills: z.array(
    z.strictObject({
      name,
      category: name,
      group: text,
      description: text,
      projectNames: list,
    }),
  ),
  settings: z.strictObject({
    welcome: text,
    visible: z.strictObject({
      locker: z.boolean(),
      court: z.boolean(),
      scoreboard: z.boolean(),
      contact: z.boolean(),
    }),
    arena: z.strictObject({
      home: color,
      away: color,
      accent: color,
      jersey: name,
      number: text,
      audio: z.boolean(),
      speed: z.number().min(0).max(2),
      hudOpacity: z.number().min(0.75).max(1),
    }),
  }),
});
export type Portfolio = z.infer<typeof schema>;
export type Profile = Portfolio["profile"];
export type Education = Profile["education"][number];
export type Certification = Profile["certifications"][number];
export type Achievement = Profile["athletics"][number];
export type SocialLink = Profile["social"][number];
export type WorkExperience = Portfolio["experiences"][number];
export type Project = Portfolio["projects"][number];
export type Skill = Portfolio["skills"][number];
export type SkillCategory = Skill["category"];
export type SiteSettings = Portfolio["settings"];
export type ArenaSettings = SiteSettings["arena"];
export type Scene = "home" | keyof SiteSettings["visible"];
export const lockers = [
  "Player profile",
  "Education",
  "Experience",
  "Certifications",
  "Technical skills",
];
export function parse(source: string) {
  const result = schema.safeParse(JSON.parse(source));
  if (!result.success) {
    const issue = result.error.issues[0];
    throw Error(issue.path.join(".") + " — " + issue.message);
  }
  return result.data;
}
