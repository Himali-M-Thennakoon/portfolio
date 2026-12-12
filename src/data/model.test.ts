import { it, expect, vi } from "vitest";
import { parse } from "./model";
import data from "./portfolio.json";
import { mkdtemp, mkdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
it("preserves data and rejects malformed JSON, missing collections and executable links", () => {
  expect(parse(JSON.stringify(data))).toEqual(data);
  for (const value of [
    "{",
    "{}",
    JSON.stringify({ ...data, projects: null }),
    JSON.stringify({
      ...data,
      profile: { ...data.profile, cvPath: "javascript:alert(1)" },
    }),
  ])
    expect(() => parse(value)).toThrow();
});
it("checks credentials and write mode and persists only to a sandboxed portfolio file", async () => {
  const dir = await mkdtemp(join(tmpdir(), "portfolio-"));
  await mkdir(join(dir, "src/data"), { recursive: true });
  const spy = vi.spyOn(process, "cwd").mockReturnValue(dir);
  try {
    vi.stubEnv("PORTFOLIO_ADMIN_PASSWORD", "temp");
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("NETLIFY", "");
    vi.stubEnv("PORTFOLIO_WRITABLE", "false");
    const { POST } = await import("../app/api/portfolio/route");
    spy.mockRestore();
    const post = (password: string, source = JSON.stringify(data)) =>
      POST(
        new Request("http://localhost/api/portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, source, path: "other" }),
        }),
      );
    expect((await post("temp")).status).toBe(403);
    vi.stubEnv("PORTFOLIO_WRITABLE", "true");
    expect((await post("wrong")).status).toBe(403);
    expect((await post("temp", "{}")).status).toBe(400);
    expect((await post("temp")).status).toBe(200);
    expect(
      JSON.parse(await readFile(join(dir, "src/data/portfolio.json"), "utf8")),
    ).toEqual(data);
  } finally {
    spy.mockRestore();
    vi.unstubAllEnvs();
    await rm(dir, { recursive: true, force: true });
  }
});
