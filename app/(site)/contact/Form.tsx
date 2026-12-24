"use client";
import { useActionState, useEffect, useState } from "react";
import { sendMessage, type ContactState } from "./actions";

export default function ContactForm({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});
  const [t, setT] = useState("");
  useEffect(() => setT(String(Date.now())), []);
  if (state.ok) return <p role="status" className="rounded-2xl bg-soft p-6 font-medium text-deep">Merci, votre message a bien été envoyé.</p>;
  const field = (name: string, label: string, type = "text", required = true) => (
    <label className="block"><span className="label">{label}</span><input name={name} type={type} required={required} defaultValue={state.values?.[name]} className="input" /></label>
  );
  return (
    <form action={action} className="space-y-4">
      {!enabled && <p className="empty">La messagerie sera activée lors de la mise en ligne. En attendant, contactez-nous par nos réseaux sociaux.</p>}
      {field("name", "Nom complet")}
      <div className="grid gap-4 sm:grid-cols-2">{field("email", "E-mail", "email")}{field("phone", "Téléphone (facultatif)", "tel", false)}</div>
      {field("subject", "Sujet")}
      <label className="block"><span className="label">Message</span><textarea name="message" rows={6} required minLength={10} maxLength={4000} defaultValue={state.values?.message} className="input" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <input type="hidden" name="t" value={t} />
      {state.error && <p role="alert" className="font-medium text-deep">⚠ {state.error}</p>}
      <button className="btn" disabled={!enabled || pending}>{pending ? "Envoi…" : "Envoyer le message"}</button>
    </form>
  );
}
