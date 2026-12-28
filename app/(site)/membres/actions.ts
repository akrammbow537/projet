"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { configured } from "@/lib/data";
import { mailReady, sendCode } from "@/lib/mail";
import { sendWelcome } from "@/lib/push";
import { MEMBER_COOKIE, PENDING_COOKIE, memberDb, memberToken } from "@/lib/members";
import type { State } from "@/app/admin/actions";

const OFF = { error: "L'espace membres n'est pas encore activé." };
const DOWN = { error: "Service indisponible. Réessayez dans un instant." };
const field = (form: FormData, n: string) => String(form.get(n) || "").slice(0, 120);
const cookie = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge });

async function enter(token: string): Promise<never> {
  const jar = await cookies();
  jar.set(MEMBER_COOKIE, token, cookie(60 * 60 * 24 * 90));
  jar.delete(PENDING_COOKIE);
  // 2 minutes après la connexion : message de bienvenue (le serveur attend après avoir répondu).
  const { data: home } = await memberDb().rpc("member_home", { p_token: token });
  if (home?.welcome_pending) after(async () => {
    await new Promise((ok) => setTimeout(ok, (Number(home.welcome_in) + 2) * 1000));
    await sendWelcome(token);
  });
  redirect("/membres/espace");
}

export async function memberRegister(_: State, form: FormData): Promise<State> {
  const key = process.env.MEMBER_SERVER_KEY;
  if (!configured || !key) return OFF;
  const email = field(form, "email").trim().toLowerCase();
  const password = String(form.get("password") || "");
  if (password.length < 8 || password.length > 72) return { error: "Choisissez un mot de passe d'au moins 8 caractères." };
  const verify = mailReady();
  const { data, error } = await memberDb().rpc("member_register", { p_key: key, p_first: field(form, "first"), p_last: field(form, "last"), p_email: email, p_password: password, p_verify: verify });
  if (error) return DOWN;
  const r = data as { error?: string; code: string; token?: string; otp?: string; first_name?: string };
  if (r.error === "exists") return { error: "Un compte existe déjà avec cet e-mail : utilisez « Se connecter »." };
  if (r.error === "wait") return { error: "Un e-mail vient d'être envoyé. Patientez une minute avant de recommencer." };
  if (r.error === "busy") return { error: "Trop d'inscriptions pour le moment. Réessayez plus tard." };
  if (r.error) return { error: "Vérifiez le prénom, le nom et l'adresse e-mail." };
  if (r.token) return enter(r.token);
  try {
    await sendCode(email, r.first_name!, r.code, r.otp!);
  } catch (e) {
    console.error("e-mail non envoyé", (e as Error).message);
    return { error: "L'e-mail n'a pas pu partir. Vérifiez l'adresse puis réessayez dans une minute." };
  }
  (await cookies()).set(PENDING_COOKIE, email, cookie(60 * 30));
  redirect("/membres/identifiant");
}

export async function memberVerify(_: State, form: FormData): Promise<State> {
  const key = process.env.MEMBER_SERVER_KEY;
  const email = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!configured || !key) return OFF;
  if (!email) return { error: "La demande a expiré : recommencez l'inscription." };
  const { data, error } = await memberDb().rpc("member_verify", { p_key: key, p_email: email, p_code: field(form, "code"), p_otp: field(form, "otp").trim() });
  if (error) return DOWN;
  if (!data) return { error: "Identifiant ou code incorrect. Après 5 essais, demandez un nouvel e-mail." };
  return enter(data as string);
}

export async function memberLogin(_: State, form: FormData): Promise<State> {
  if (!configured) return OFF;
  const { data, error } = await memberDb().rpc("member_login", { p_email: field(form, "email"), p_password: String(form.get("password") || "").slice(0, 72) });
  if (error) return DOWN;
  if (!data) return { error: "E-mail ou mot de passe incorrect. Après plusieurs essais, le compte est bloqué 15 minutes." };
  return enter(data as string);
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
