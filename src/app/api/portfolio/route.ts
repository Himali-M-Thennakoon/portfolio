import { load, persist, writable } from "@/data/server";
import { parse } from "@/data/model";
export async function POST(request: Request) {
  const secret = process.env.PORTFOLIO_ADMIN_PASSWORD;
  if (!secret)
    return new Response("Set PORTFOLIO_ADMIN_PASSWORD on the server.", {
      status: 503,
    });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response("JSON required", { status: 415 });
  const body = await request.json().catch(() => null);
  if (body?.password !== secret)
    return new Response("Incorrect password", { status: 403 });
  if (body.source === undefined)
    return Response.json({ data: await load(), write: writable() });
  if (!writable()) return new Response("Read-only deployment", { status: 403 });
  try {
    parse(body.source);
  } catch {
    return new Response("Invalid portfolio", { status: 400 });
  }
  try {
    return Response.json({ data: await persist(body.source), write: true });
  } catch {
    return new Response("File write failed. Check server permissions.", {
      status: 500,
    });
  }
}
