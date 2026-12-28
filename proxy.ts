import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { GATE_COOKIE, gateOk } from "@/lib/gate";
import { MEMBER_COOKIE, VISITOR_COOKIE } from "@/lib/members";

// L'application s'ouvre sur la connexion. Les moteurs de recherche et aperçus de liens voient l'accueil.
function home(req: NextRequest) {
  if (req.nextUrl.searchParams.has("visite")) {
    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.set(VISITOR_COOKIE, "1", { sameSite: "lax", path: "/" }); // jusqu'à la fermeture
    return res;
  }
  const robot = /bot|crawl|spider|facebookexternalhit|whatsapp|preview/i.test(req.headers.get("user-agent") || "");
  if (robot || req.cookies.has(MEMBER_COOKIE) || req.cookies.has(VISITOR_COOKIE) || !process.env.NEXT_PUBLIC_SUPABASE_URL) return NextResponse.next();
  return NextResponse.redirect(new URL("/membres", req.url));
}

// Rafraîchit la session et protège /admin.
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === "/") return home(req);
  // Sans le lien d'accès personnel, l'administration répond « page introuvable ».
  if (!gateOk(req.cookies.get(GATE_COOKIE)?.value)) return NextResponse.rewrite(new URL("/introuvable", req.url), { status: 404 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const login = req.nextUrl.pathname === "/admin/connexion";
  const toLogin = () => NextResponse.redirect(new URL("/admin/connexion", req.url));
  if (!url || !key) return login ? NextResponse.next() : toLogin();

  let res = NextResponse.next({ request: req });
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (all) => {
        all.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        all.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await db.auth.getUser();
  return !user && !login ? toLogin() : res;
}

export const config = { matcher: ["/", "/admin/:path*"] };
