import type { CourtZone } from "@/types/portfolio";

export const courtZones: CourtZone[] = [
  { id: "profile", number: "01", label: "Player Profile", shortLabel: "Profile", position: [-3.7, 0, -2.8] },
  { id: "training", number: "02", label: "Training Zone", shortLabel: "Skills", position: [0, 0, -1.85] },
  { id: "projects", number: "03", label: "Match Archive", shortLabel: "Projects", position: [3.7, 0, -2.8] },
  { id: "career", number: "04", label: "Career Timeline", shortLabel: "Career", position: [-3.7, 0, 2.8] },
  { id: "practice", number: "05", label: "Practice Player", shortLabel: "Practice", position: [0, 0, 1.85] },
  { id: "contact", number: "06", label: "Team Connect", shortLabel: "Contact", position: [3.7, 0, 2.8] },
];
