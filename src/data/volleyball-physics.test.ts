import { describe, expect, it } from "vitest";
import { ballRadius, crossesNet, sampleFlight, stepFreeBall, type FreeBall } from "./volleyball-physics";
import { createRally, createTour } from "./volleyball-rally";

describe("volleyball physics", () => {
  it("connects each planned shot to the next contact without clipping the net", () => {
    for (const legs of [createRally("profile"), createRally("practice"), createTour()]) {
      for (const leg of legs) {
        let last = sampleFlight(leg, 0).position;
        for (let index = 1; index <= 60; index += 1) {
          const next = sampleFlight(leg, index / 60).position;
          expect(crossesNet(last, next)).toBe(false);
          last = next;
        }
        leg.to.forEach((value, axis) => expect(last[axis]).toBeCloseTo(value));
      }
    }
  });

  it("detects a low shot crossing either side of the net", () => {
    expect(crossesNet([0, 2, 0.4], [0, 2, -0.4])).toBe(true);
    expect(crossesNet([0, 2, -0.4], [0, 2, 0.4])).toBe(true);
    expect(crossesNet([0, 3, 0.4], [0, 3, -0.4])).toBe(false);
    expect(crossesNet([10, 2, 0.4], [10, 2, -0.4])).toBe(false);
  });

  it("bounces on impact and settles without sinking through the floor", () => {
    const ball: FreeBall = { position: [0, ballRadius + 0.02, 1], velocity: [2, -4, 0] };
    expect(stepFreeBall(ball, 1 / 120)).toBe(true);
    expect(ball.velocity[1]).toBeGreaterThan(0);
    expect(ball.position[1]).toBe(ballRadius);
    for (let step = 0; step < 360; step += 1) stepFreeBall(ball, 1 / 120);
    expect(ball.position[1]).toBe(ballRadius);
    expect(ball.velocity[1]).toBe(0);
    expect(ball.velocity[0]).toBeLessThan(0.02);
  });
});
