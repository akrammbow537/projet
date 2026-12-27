import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, codeOk, gateValue } from "@/lib/gate";

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  if (!codeOk((await params).code)) return new NextResponse("Page introuvable", { status: 404 });
  const res = NextResponse.redirect(new URL("/admin/connexion", req.url));
  res.cookies.set(GATE_COOKIE, gateValue(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 90 });
  res.headers.set("Cache-Control", "no-store");
  return res;
}
