"use server";
import { configured, publicDb } from "@/lib/data";

export type ContactState = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string) => String(form.get(k) || "").trim();
  const v = { name: get("name"), email: get("email"), phone: get("phone"), subject: get("subject"), message: get("message") };
  const fail = (error: string) => ({ error, values: v });
  // Anti-spam : champ invisible + délai minimal de saisie
  if (get("website")) return { ok: true };
  if (Date.now() - Number(get("t")) < 3000) return fail("Envoi trop rapide. Veuillez réessayer.");
  if (v.name.length < 2 || v.name.length > 100) return fail("Indiquez votre nom (2 à 100 caractères).");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email) || v.email.length > 200) return fail("Adresse e-mail invalide.");
  if (v.phone.length > 40) return fail("Numéro de téléphone trop long.");
  if (v.subject.length < 2 || v.subject.length > 150) return fail("Indiquez un sujet (2 à 150 caractères).");
  if (v.message.length < 10 || v.message.length > 4000) return fail("Le message doit contenir entre 10 et 4000 caractères.");
  if (!configured) return fail("La messagerie n'est pas encore activée.");
  const { error } = await publicDb().from("contact_messages").insert(v);
  if (error) return fail(error.message.includes("rate_limit") ? "Trop de messages envoyés. Réessayez dans une heure." : "Le message n'a pas pu être envoyé.");
  return { ok: true };
}
