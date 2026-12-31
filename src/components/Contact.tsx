"use client";
import { FormEvent, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { site } from "@/data/site";
import { supabase } from "@/data/supabase";
import Sticker from "./Sticker";
import { Reveal } from "./ui";

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    if (data.get("website")) return; // piège anti-robots
    setStatus("sending");
    try {
      const r = await fetch(`${supabase.url}/rest/v1/contact_messages`, {
        method: "POST",
        headers: { apikey: supabase.key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(Object.fromEntries(["name", "email", "subject", "message"].map((k) => [k, String(data.get(k)).trim()]))),
      });
      if (!r.ok) throw new Error();
      form.reset(); setStatus("ok");
    } catch { setStatus("error"); }
  }
  return (
    <section id="contact" className="section relative overflow-hidden bg-[#182B49] text-white">
      <div className="wrap grid gap-14 lg:grid-cols-2">
        <Reveal>
          <h2 className="display text-[clamp(2.7rem,7vw,5.8rem)]">Un projet <span className="gold-text">en tête ?</span></h2>
          <p className="display mt-6 text-xl">Créons ensemble quelque chose de remarquable.</p>
          <p className="mt-4 max-w-md text-white/75">Vous avez une idée, un projet créatif, un besoin en communication ou une opportunité de collaboration ? Je serais ravi d&apos;en discuter avec vous.</p>
          <div className="mt-8 flex flex-col items-start gap-5">
            {site.whatsapp.map((w, i) => (
              <div key={w.url}><a href={w.url} target="_blank" rel="noreferrer" className={`btn ${i ? "btn-line" : "btn-gold"}`}><MessageCircle size={18} />{w.label}</a><p className="mt-1.5 pl-3 text-sm text-white/70">{w.number}</p></div>
            ))}
            <a href="#contact-form" className="btn btn-white">Travaillons ensemble</a>
            {site.email && <a className="underline-grow" href={`mailto:${site.email}`}>{site.email}</a>}
          </div>
          <div className="mt-8"><Sticker text="CRÉONS !" tone="lime" icon="spark" /></div>
        </Reveal>
        <Reveal delay={0.1}>
          <form id="contact-form" onSubmit={submit} className="scroll-mt-24 space-y-4 rounded-3xl bg-white p-6 text-[#182B49] shadow-2xl md:p-9">
            {[["name", "Nom complet", "text", "name"], ["email", "Adresse e-mail", "email", "email"], ["subject", "Objet", "text", "off"]].map(([n, l, t, a]) => (
              <label key={n} className="block text-sm font-bold">{l}<input required maxLength={n === "name" ? 120 : 200} name={n} type={t} autoComplete={a} className="field" /></label>
            ))}
            <label className="block text-sm font-bold">Votre message<textarea required name="message" maxLength={5000} rows={5} className="field" /></label>
            <button disabled={status === "sending"} className="btn btn-navy w-full justify-center"><Send size={18} />{status === "sending" ? "Envoi…" : "Envoyer le message"}</button>
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <p role="status" className="text-center text-sm font-semibold">{status === "ok" && "Merci, votre message est envoyé."}{status === "error" && "L'envoi a échoué. Réessayez ou écrivez-moi sur WhatsApp."}</p>
          </form>
        </Reveal>
      </div>
      <p className="wrap mt-16 border-t border-white/15 pt-6 text-center text-xs font-bold uppercase tracking-widest text-[#E6C75B]">Ouvert aux missions freelance, collaborations créatives et opportunités professionnelles.</p>
    </section>
  );
}
