import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { GATE_COOKIE, gateOk } from "@/lib/gate";

// Rafraîchit la session et protège /admin.
export async function proxy(req: NextRequest) {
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

export const config = { matcher: ["/admin/:path*"] };
