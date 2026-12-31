"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { categories, projects } from "@/data/projects";
import { site } from "@/data/site";
import { Heading } from "./ui";

export default function Portfolio() {
  const [filter, setFilter] = useState("Tous les projets");
  const list = projects.filter((p) => filter === "Tous les projets" || (p.categories as string[]).includes(filter));
  return (
    <section id="works" className="section">
      <div className="wrap">
        <Heading kicker="Portfolio" title="Projets choisis." sub="Une sélection d'idées, de concepts et d'expériences visuelles." />
        <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filtrer les projets">
          {["Tous les projets", ...categories].map((c) => (
            <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)} className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${filter === c ? "border-[#182B49] bg-[#182B49] text-white" : "border-[#182B49]/20 hover:border-[#182B49]"}`}>{c}</button>
          ))}
        </div>
        <motion.div layout className="grid gap-x-7 gap-y-12 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.article key={p.slug} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className={i % 2 ? "md:mt-20" : ""}>
                <Link href={`/projects/${p.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#e9ecf2]">
                    <Image src={p.cover.src} alt={p.cover.alt} fill sizes="(max-width:768px) 100vw, 50vw" className={`transition duration-700 group-hover:scale-105 object-cover`} />
                    <span className="absolute right-4 top-4 grid h-14 w-14 place-items-center rounded-full text-[#182B49] gold-bg transition group-hover:rotate-45"><ArrowUpRight /></span>
                  </div>
                  <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#8a6614]">{p.categories.join(" · ")}</p>
                  <h3 className="display mt-1 text-2xl">{p.title}</h3>
                  {p.note && <p className="mt-1 text-sm opacity-70">{p.note}</p>}
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
        {!list.length && <p className="rounded-3xl border-2 border-dashed border-[#182B49]/20 p-12 text-center">Les projets <strong>{filter}</strong> arrivent bientôt. En attendant, retrouvez mon travail sur Behance.</p>}
        <div className="mt-14 text-center"><a className="btn btn-navy" href={site.behance} target="_blank" rel="noreferrer">Voir plus sur Behance <ArrowUpRight size={18} /></a></div>
      </div>
    </section>
  );
}
