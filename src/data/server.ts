import { readFile, writeFile, rename, unlink } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "./model";
import { connection } from "next/server";
import { cache } from "react";
const file = join(process.cwd(), "src/data/portfolio.json");
export const load = cache(async () => {
  if (process.env.NEXT_PUBLIC_EXPORT !== "true") await connection();
  return parse(await readFile(file, "utf8"));
});
export function writable() {
  return (
    process.env.PORTFOLIO_WRITABLE === "true" &&
    !process.env.VERCEL &&
    !process.env.NETLIFY
  );
}
export async function persist(raw: string) {
  const data = parse(raw);
  const tmp = file + "." + crypto.randomUUID() + ".tmp";
  try {
    await writeFile(tmp, JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
    await rename(tmp, file);
  } finally {
    await unlink(tmp).catch(() => {});
  }
  return data;
}
