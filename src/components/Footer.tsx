import Link from "next/link";
import { nav } from "@/data/site";
import { socials } from "@/data/socials";
import SocialIcon from "./SocialIcon";
import Sticker from "./Sticker";

export default function Footer() {
  return (
    <footer className="bg-[#0f1c31] py-14 text-white">
      <div className="wrap grid gap-10 md:grid-cols-3">
        <div><p className="display text-2xl">Akram Ibrahim Mbow</p><p className="mt-3 text-white/70">Créatif digital / Graphiste / Motion Designer.<br />Dakar, Sénégal.</p></div>
        <nav aria-label="Pied de page"><ul className="grid grid-cols-2 gap-2">{nav.map(([l, h]) => <li key={h}><Link className="underline-grow" href={h}>{l}</Link></li>)}</ul></nav>
        <div>
          <ul className="flex flex-wrap gap-3">{socials.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noreferrer" aria-label={s.label} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 transition hover:-translate-y-1 hover:bg-white hover:text-[#182B49]"><SocialIcon id={s.id} size={18} /></a></li>)}</ul>
          <div className="mt-6"><Sticker text="FAIT AVEC CRÉATIVITÉ" tone="gold" icon="heart" size={0.8} /></div>
        </div>
      </div>
      <p className="wrap mt-10 border-t border-white/10 pt-6 text-sm text-white/60">© {new Date().getFullYear()} — Akram Ibrahim Mbow. Tous droits réservés.</p>
    </footer>
  );
}
