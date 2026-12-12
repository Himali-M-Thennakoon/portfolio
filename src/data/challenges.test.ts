import { describe, expect, it } from "vitest";
import { challenges } from "./challenges";

describe("challenge data", () => {
  it("marks exactly one defect in each scenario", () => {
    for (const challenge of challenges) {
      expect(challenge.options.filter((option) => option.isDefect)).toHaveLength(1);
    }
  });

  it("includes required scenario fields", () => {
    for (const challenge of challenges) {
      expect(challenge.scenario).not.toBe("");
      expect(challenge.expected).not.toBe("");
      expect(challenge.explanation).not.toBe("");
    }
  });
});
