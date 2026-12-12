import { describe, expect, it } from "vitest";
import { awardPoint, matchTarget } from "./volleyball-game";

describe("volleyball scoring", () => {
  it("awards a point only to the side that won the rally", () => {
    const playerPoint = awardPoint({ player: 0, opponent: 0 }, "player");
    const opponentPoint = awardPoint(playerPoint, "opponent");
    expect(playerPoint).toEqual({ player: 1, opponent: 0 });
    expect(opponentPoint).toEqual({ player: 1, opponent: 1 });
  });

  it("locks the score when either side reaches the match target", () => {
    for (const winner of ["player", "opponent"] as const) {
      const finalScore = awardPoint({ player: matchTarget - 1, opponent: matchTarget - 1 }, winner);
      expect(finalScore[winner]).toBe(matchTarget);
      expect(awardPoint(finalScore, winner)).toBe(finalScore);
    }
  });
});
