"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff, serverDb } from "@/lib/auth";
import { configured } from "@/lib/data";
import { hasAccess } from "@/lib/access";
import { push } from "@/lib/push";
import { RESOURCES } from "@/lib/resources";
import { GROUPS } from "@/lib/settings";
import { slugify, youtubeId } from "@/lib/utils";

export type State = { error?: string; ok?: string };

// Limite de tentatives par instance ; Supabase Auth applique aussi ses propres limites.
const attempts = new Map<string, { n: number; until: number }>();

export async function login(_: State, form: FormData): Promise<State> {
  if (!configured) return { error: "Supabase n'est pas configuré." };
  if (!(await hasAccess())) return { error: "Ouvrez d'abord votre lien d'accès personnel." };
  const email = String(form.get("email") || "").trim().toLowerCase();
  const key = `${(await headers()).get("x-forwarded-for")?.split(",")[0]}|${email}`;
  const a = attempts.get(key);
  const current = a && a.until > Date.now() ? a : { n: 0, until: Date.now() + 15 * 60_000 };
  if (current.n >= 5) return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
  const db = await serverDb();
  const { error } = await db.auth.signInWithPassword({ email, password: String(form.get("password") || "") });
  if (error) {
    attempts.set(key, { ...current, n: current.n + 1 });
    return { error: "E-mail ou mot de passe incorrect." };
  }
  attempts.delete(key);
  redirect("/admin");
}

export async function logout() {
  const db = await serverDb();
  await db.auth.signOut();
  redirect("/admin/connexion");
}

export async function saveItem(resource: string, id: string, _: State, form: FormData): Promise<State> {
  const r = RESOURCES[resource];
  if (!r) return { error: "Rubrique inconnue." };
  const { db } = await requireStaff(r.roles);
  const row: Record<string, unknown> = {};
  for (const f of r.fields) {
    const v = String(form.get(f.name) ?? "").trim();
    if (f.type === "checkbox") { row[f.name] = form.get(f.name) === "on"; continue; }
    if (f.required && !v) return { error: `Le champ « ${f.label} » est obligatoire.` };
    if (f.type === "slug") {
      row[f.name] = slugify(v || String(form.get("title") || form.get("name") || "")) || crypto.randomUUID().slice(0, 8);
    } else if (f.type === "number") row[f.name] = v === "" ? (f.default ?? null) : Math.trunc(Number(v));
    else if (f.type === "datetime") row[f.name] = v ? `${v}:00Z` : new Date().toISOString();
    else row[f.name] = v === "" && ["date", "time", "relation"].includes(f.type) ? null : v;
  }
  if (r.table === "video_contents" && !youtubeId(String(row.youtube_url))) return { error: "Adresse YouTube non reconnue (https://youtube.com/watch?v=… ou https://youtu.be/…)." };
  if (r.table === "banners") {
    row.link_url ||= null;
    if (row.link_url && !/^(https:\/\/|\/($|[^/]))/.test(String(row.link_url))) return { error: "Le lien doit commencer par https:// ou par / (page du site)." };
  }
  if (r.table === "media" && !row.url) return { error: "Ajoutez une image." };

  const q = id === "nouveau" ? db.from(r.table).insert(row) : db.from(r.table).update(row).eq("id", id);
  const { data, error } = await q.select("id");
  if (error) return { error: error.code === "23505" ? "Cette adresse de page existe déjà : modifiez-la." : `Enregistrement refusé : ${error.message}` };
  if (!data?.length) return { error: "Enregistrement refusé : droits insuffisants ou élément supprimé." };
  revalidatePath("/", "layout");
  redirect(`/admin/${resource}?ok=1`);
}

export async function deleteItem(resource: string, id: string) {
  const r = RESOURCES[resource];
  if (!r) return;
  const { db } = await requireStaff(r.roles);
  const { data } = await db.from(r.table).delete().eq("id", id).select("*");
  const path = data?.[0]?.path;
  if (r.table === "media" && path) await db.storage.from("media").remove([path]);
  revalidatePath("/", "layout");
  redirect(`/admin/${resource}?${data?.length ? "ok=1" : "erreur=1"}`);
}

export async function saveSettings(group: number, _: State, form: FormData): Promise<State> {
  const { db, role } = await requireStaff(["admin", "editor"]);
  const fields = GROUPS[group]?.fields.filter((f) => role === "admin" || !f.key.startsWith("site.")) || [];
  const rows = [];
  for (const f of fields) {
    const value = String(form.get(f.key) ?? "").trim();
    if (f.type === "color" && !/^#[0-9a-fA-F]{6}$/.test(value)) return { error: `${f.label} : couleur invalide.` };
    if ((f.type === "url" || f.type === "image") && value && !/^(https:\/\/|\/(?!\/))/.test(value)) return { error: `${f.label} : l'adresse doit commencer par https://` };
    if (f.key === "site.wave" && value && !value.startsWith("https://pay.wave.com/")) return { error: "Le lien Wave doit commencer par https://pay.wave.com/" };
    rows.push({ key: f.key, value });
  }
  if (!rows.length) return { error: "Aucun champ modifiable avec votre rôle." };
  const { error } = await db.from("site_settings").upsert(rows);
  if (error) return { error: `Enregistrement refusé : ${error.message}` };
  revalidatePath("/", "layout");
  return { ok: "Modifications enregistrées et visibles sur le site." };
}

export async function setRole(_: State, form: FormData): Promise<State> {
  const { db } = await requireStaff(["admin"]);
  const { error } = await db.rpc("set_member_role", { member_email: String(form.get("email") || "").trim(), new_role: String(form.get("role")) });
  if (error) {
    if (error.message.includes("user_not_found")) return { error: "Aucun compte avec cet e-mail. Créez-le d'abord dans Supabase > Authentication." };
    if (error.message.includes("cannot_change_self")) return { error: "Vous ne pouvez pas modifier votre propre rôle." };
    return { error: "Modification refusée." };
  }
  revalidatePath("/admin/utilisateurs");
  return { ok: "Rôle mis à jour." };
}

export async function messageAction(id: string, what: "read" | "delete") {
  const { db } = await requireStaff(["admin"]);
  if (what === "delete") await db.from("contact_messages").delete().eq("id", id);
  else await db.from("contact_messages").update({ is_read: true }).eq("id", id);
  revalidatePath("/admin/messages");
}

export async function addMember(_: State, form: FormData): Promise<State> {
  const { db } = await requireStaff(["admin"]);
  const first = String(form.get("first") || "").trim(), last = String(form.get("last") || "").trim();
  if (!first || !last) return { error: "Prénom et nom sont obligatoires." };
  const { data, error } = await db.rpc("create_member", { p_first: first, p_last: last });
  const m = (data as { code: string; pin: string }[] | null)?.[0];
  if (error || !m) return { error: "Création refusée." };
  revalidatePath("/admin/membres");
  return { ok: `${first} ${last} : identifiant ${m.code}, code secret ${m.pin}. Notez-le maintenant : il ne sera plus affiché.` };
}

export async function newPin(id: string, _: State, __: FormData): Promise<State> {
  const { db } = await requireStaff(["admin"]);
  const { data, error } = await db.rpc("reset_member_pin", { p_id: id });
  if (error) return { error: "Modification refusée." };
  return { ok: `Nouveau code secret : ${data}. Notez-le maintenant.` };
}

export async function memberAction(id: string, what: "on" | "off" | "delete") {
  const { db } = await requireStaff(["admin"]);
  if (what === "delete") await db.from("members").delete().eq("id", id);
  else await db.from("members").update({ active: what === "on" }).eq("id", id);
  revalidatePath("/admin/membres");
}

export async function sendNotification(_: State, form: FormData): Promise<State> {
  const { db } = await requireStaff(["admin", "editor"]);
  const title = String(form.get("title") || "").trim(), body = String(form.get("body") || "").trim();
  if (title.length < 2 || body.length < 2) return { error: "Titre et message sont obligatoires." };
  const { error } = await db.from("notifications").insert({ title, body });
  if (error) return { error: "Envoi refusé." };
  revalidatePath("/admin/notifications");
  const { sent, failed } = await push(db, { title, body, url: "/membres/espace" });
  return { ok: `Message publié. Notification envoyée à ${sent} appareil(s)${failed ? `, ${failed} échec(s)` : ""}.` };
}

export async function deleteNotification(id: string) {
  const { db } = await requireStaff(["admin", "editor"]);
  await db.from("notifications").delete().eq("id", id);
  revalidatePath("/admin/notifications");
}
