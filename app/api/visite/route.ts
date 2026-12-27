import { configured, publicDb } from "@/lib/data";

export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  if (!configured || req.headers.get("sec-fetch-site") !== "same-origin") return done;
  if (/bot|crawl|spider|preview|headless/i.test(req.headers.get("user-agent") || "")) return done;
  const body = await req.json().catch(() => null);
  if (typeof body?.path === "string") await publicDb().rpc("track_view", { p_path: body.path.slice(0, 121), p_new: body.first === true });
  return done;
}
