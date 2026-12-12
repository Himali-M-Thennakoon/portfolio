import type { TouchAction } from "./volleyball-rally";

export const matchTarget = 7;
export const hitWindowStart = 0.54;

export interface MatchScore {
  player: number;
  opponent: number;
}

export type PointWinner = keyof MatchScore;
export type RallyResult = "winner" | "early" | "missed" | "net";
export type HitCue = { action: TouchAction; phase: "track" | "ready" | "hit" } | null;

export function awardPoint(score: MatchScore, winner: PointWinner): MatchScore {
  if (score.player >= matchTarget || score.opponent >= matchTarget) return score;
  return { ...score, [winner]: score[winner] + 1 };
}
