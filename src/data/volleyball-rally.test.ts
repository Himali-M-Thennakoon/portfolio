import { describe, expect, it } from "vitest";
import { courtZones } from "./court-zones";
import { createRally, createTour } from "./volleyball-rally";

describe("automatic court tour", () => {
  it("passes through every player and restarts from the last ball position", () => {
    const first = createTour();
    const last = first.at(-1);
    const next = createTour(last);

    expect(first[0].touch?.player.id).toBe("profile");
    expect(next[0].touch?.player.id).not.toBe(last?.touch?.player.id);
    expect(next[0].from).toEqual(last?.to);
    for (const route of [first, next]) {
      expect(new Set(route.map((leg) => leg.touch?.player.id))).toEqual(new Set(courtZones.map((zone) => zone.id)));
      expect(route.slice(1).map((leg) => leg.from)).toEqual(route.slice(0, -1).map((leg) => leg.to));
    }
  });
});

describe("volleyball rally", () => {
  for (const player of courtZones) {
    it(`builds a continuous three-touch rally for player ${player.number}`, () => {
      const legs = createRally(player.id);
      const touches = legs.flatMap((leg) => leg.touch ? [leg.touch] : []);
      const side = Math.sign(player.position[2]);

      expect(touches.map((touch) => touch.action)).toEqual(["Receive", "Set", "Spike"]);
      expect(touches[0].player.id).toBe(player.id);
      expect(new Set(touches.map((touch) => touch.player.id)).size).toBe(3);
      expect(touches.every((touch) => Math.sign(touch.player.position[2]) === side)).toBe(true);
      expect(Math.abs(legs[0].from[2])).toBeGreaterThan(9);
      expect(Math.sign(legs[0].from[2])).toBe(-side);
      expect(legs.slice(1).map((leg) => leg.from)).toEqual(legs.slice(0, -1).map((leg) => leg.to));
      expect(legs.at(-1)?.to[2]).toBe(-side * 6.6);
      for (const { from, to, lift } of [legs[0], legs[3]]) {
        const crossing = from[2] / (from[2] - to[2]);
        const y = from[1] + (to[1] - from[1]) * crossing + 4 * lift * crossing * (1 - crossing);
        expect(y).toBeGreaterThan(2.66);
      }
    });
  }
});
