import { describe, expect, it } from "vitest";
import { courtZones } from "./court-zones";

describe("court zones", () => {
  it("contains six unique zones", () => {
    expect(courtZones).toHaveLength(6);
    expect(new Set(courtZones.map((zone) => zone.id)).size).toBe(6);
  });

  it("contains sequential visible numbers", () => {
    expect(courtZones.map((zone) => zone.number)).toEqual(["01", "02", "03", "04", "05", "06"]);
  });
});
