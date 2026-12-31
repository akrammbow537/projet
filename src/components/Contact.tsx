"use client";
import { FormEvent, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { site } from "@/data/site";
import Sticker from "./Sticker";
import { Reveal } from "./ui";

const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
const key = process.env.NEXT_PUBLIC_FORM_KEY;

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    if (!endpoint) {
      // Sans service d'envoi : le message part par WhatsApp.
      const text = `Bonjour Akram,\nNom : ${data.get("name")}\nE-mail : ${data.get("email")}\nSujet : ${data.get("subject")}\n\n${data.get("message")}`;
      location.href = `${site.whatsapp[0].url}?text=${encodeURIComponent(text)}`;
      return;
    }
    setStatus("sending");
    if (key) data.append("access_key", key);
    try {
      const r = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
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
              <label key={n} className="block text-sm font-bold">{l}<input required name={n} type={t} autoComplete={a} className="field" /></label>
            ))}
            <label className="block text-sm font-bold">Votre message<textarea required name="message" rows={5} className="field" /></label>
            <button disabled={status === "sending"} className="btn btn-navy w-full justify-center"><Send size={18} />{status === "sending" ? "Envoi…" : "Envoyer le message"}</button>
            {!endpoint && <p className="text-center text-xs opacity-70">Votre message s&apos;ouvrira dans WhatsApp, prêt à envoyer.</p>}
            <p role="status" className="text-center text-sm font-semibold">{status === "ok" && "Merci, votre message est envoyé."}{status === "error" && "L'envoi a échoué. Réessayez ou écrivez-moi sur WhatsApp."}</p>
          </form>
        </Reveal>
      </div>
      <p className="wrap mt-16 border-t border-white/15 pt-6 text-center text-xs font-bold uppercase tracking-widest text-[#E6C75B]">Ouvert aux missions freelance, collaborations créatives et opportunités professionnelles.</p>
    </section>
  );
}
