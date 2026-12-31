import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/data/site";
import { Reveal } from "./ui";

const points = ["Création du média", "Identité graphique", "Stratégie digitale", "Community Management", "Production de contenus", "Développement de l'audience"];
const Slot = ({ label, className = "" }: { label: string; className?: string }) => (
  <div className={`grid place-items-center rounded-xl border-2 border-dashed border-[#182B49]/30 bg-[#e9ecf2] p-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#182B49]/60 ${className}`}>Placeholder<br />{label}</div>
);

export default function Senactuplus() {
  return (
    <section id="senactuplus" className="section overflow-hidden bg-[#0f1c31] text-white">
      <div className="wrap grid items-center gap-16 lg:grid-cols-2">
        <Reveal>
          <p className="mb-4 text-xs font-bold uppercase tracking-[.25em] text-[#E6C75B]">Projet phare · Senactuplus</p>
          <h2 className="display text-[clamp(2.2rem,5vw,4.2rem)]">Plus qu&apos;un média.<br /><span className="gold-text">Une vision digitale.</span></h2>
          <p className="mt-6 text-lg text-white/80">Senactuplus est un média digital consacré à l&apos;actualité sénégalaise. Un projet entrepreneurial que j&apos;ai fondé avec l&apos;ambition de développer une présence médiatique forte sur les plateformes numériques.</p>
          <ol className="mt-8 grid gap-x-6 sm:grid-cols-2">{points.map((p, i) => <li key={p} className="flex gap-3 border-t border-white/15 py-3"><span className="text-[#E6C75B]">0{i + 1}</span>{p}</li>)}</ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-gold" href={site.senactuplus} target="_blank" rel="noreferrer">Découvrir Senactuplus <ArrowUpRight size={18} /></a>
            <a className="btn btn-line" href={site.senactuTiktok} target="_blank" rel="noreferrer">Suivre Senactuplus sur TikTok</a>
            <Link className="btn btn-line" href="/#contact">Collaborons</Link>
          </div>
        </Reveal>
        <Reveal className="relative mx-auto h-[36rem] w-full max-w-md">
          <div className="absolute left-0 top-10 w-48 -rotate-6 bg-[#fdfbf4] p-4 text-[#182B49] shadow-2xl">
            <p className="display border-b-4 border-[#182B49] pb-1 text-lg">SENACTU+</p>
            <Slot label="visuel à la une" className="my-2 h-32" />
            {[1, .8, .9, .6].map((w, i) => <span key={i} className="mb-1.5 block h-1.5 bg-[#182B49]/20" style={{ width: `${w * 100}%` }} />)}
          </div>
          <div className="absolute right-2 top-0 h-[33rem] w-64 rotate-3 rounded-[2.7rem] border-[9px] border-black bg-white p-3 text-[#182B49] shadow-2xl">
            <div className="mx-auto mb-4 h-5 w-20 rounded-full bg-black" />
            <p className="display text-xl">Senactu<span className="text-[#B58A25]">plus</span></p>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest opacity-60">Actualité du Sénégal</p>
            <Slot label="publication" className="h-52" />
            <div className="mt-3 grid grid-cols-2 gap-2"><Slot label="vidéo" className="h-28" /><Slot label="story" className="h-28" /></div>
          </div>
          <p className="display absolute bottom-6 left-0 -rotate-3 bg-white px-4 py-2 text-[#182B49] shadow-xl">L&apos;info, en digital.</p>
        </Reveal>
      </div>
    </section>
  );
}
