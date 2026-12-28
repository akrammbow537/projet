"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { configured } from "@/lib/data";
import { sendWelcome } from "@/lib/push";
import { MEMBER_COOKIE, memberDb, memberToken } from "@/lib/members";
import type { State } from "@/app/admin/actions";

export async function memberLogin(_: State, form: FormData): Promise<State> {
  if (!configured) return { error: "L'espace membres n'est pas encore activé." };
  const field = (n: string) => String(form.get(n) || "").slice(0, 80);
  const { data, error } = await memberDb().rpc("member_login", { p_first: field("first"), p_last: field("last"), p_code: field("code"), p_pin: field("pin") });
  if (error) return { error: "Connexion indisponible. Réessayez dans un instant." };
  if (!data) return { error: "Informations incorrectes. Après plusieurs essais, le compte est bloqué un moment : contactez le Daara." };
  (await cookies()).set(MEMBER_COOKIE, data as string, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 90 });
  // 2 minutes après la connexion : message de bienvenue (le serveur attend après avoir répondu).
  const { data: home } = await memberDb().rpc("member_home", { p_token: data as string });
  if (home?.welcome_pending) after(async () => {
    await new Promise((ok) => setTimeout(ok, (Number(home.welcome_in) + 2) * 1000));
    await sendWelcome(data as string);
  });
  redirect("/membres/espace");
}

export async function memberLogout(endpoint: string) {
  const token = await memberToken();
  if (token) await memberDb().rpc("member_logout", { p_token: token, p_endpoint: endpoint.slice(0, 600) });
  (await cookies()).delete(MEMBER_COOKIE);
  redirect("/membres");
}

export async function savePush(sub: { endpoint: string; p256dh: string; auth: string }) {
  const token = await memberToken();
  if (!token) return false;
  const { data } = await memberDb().rpc("member_subscribe", { p_token: token, p_endpoint: String(sub.endpoint), p_p256dh: String(sub.p256dh), p_auth: String(sub.auth) });
  if (data === true) await sendWelcome(token); // notifications activées après les 2 minutes
  return data === true;
}
