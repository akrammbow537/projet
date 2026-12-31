import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/data/site";
import { Reveal } from "./ui";

const points = ["Création du média", "Identité graphique", "Stratégie digitale", "Community Management", "Production de contenus", "Développement de l'audience"];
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
        <Reveal className="relative mx-auto h-[31rem] w-full max-w-md">
          <div className="absolute left-0 top-28 w-52 -rotate-6 bg-white p-2 shadow-2xl">
            <Image src="/images/senactu-post.webp" alt="Publication Senactuplus, rubrique politique" width={700} height={700} sizes="210px" className="h-auto w-full" />
          </div>
          <div className="absolute right-0 top-0 w-64 rotate-3 overflow-hidden rounded-[2.7rem] border-[9px] border-black bg-black shadow-2xl">
            <div className="mx-auto my-3 h-5 w-20 rounded-full bg-[#1c1c1e]" />
            <Image src="/images/senactu-tiktok.webp" alt="Profil TikTok de Sen Actu+ et ses dernières publications" width={600} height={898} sizes="260px" className="h-auto w-full" />
            <div className="h-6" />
          </div>
          <p className="display absolute bottom-2 left-0 -rotate-3 bg-white px-4 py-2 text-[#182B49] shadow-xl">L&apos;info, en digital.</p>
        </Reveal>
      </div>
    </section>
  );
}
