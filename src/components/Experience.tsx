"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { experiences } from "@/data/experiences";
import { Heading, Reveal } from "./ui";

const Todo = () => <em className="rounded border border-dashed border-current px-2 text-sm not-italic opacity-60">à compléter</em>;

export default function Experience() {
  const [open, setOpen] = useState(0);
  return (
    <section id="experience" className="section bg-[#F3F5F9]">
      <div className="wrap">
        <Heading kicker="Parcours" title="Mes expériences." />
        <ol className="relative ml-2 space-y-5 border-l-2 border-[#182B49]/15 pl-6 md:pl-10">
          {experiences.map((e, i) => (
            <li key={e.org} className="relative">
              <span className="absolute -left-[33px] top-8 h-4 w-4 rounded-full border-4 border-white gold-bg md:-left-[49px]" />
              <Reveal>
                <article className={`rounded-3xl p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl md:p-8 ${e.featured ? "bg-[#182B49] text-white" : "bg-white"}`}>
                  <button className="flex w-full items-start justify-between gap-4 text-left" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                    <span>
                      <span className="text-xs font-bold uppercase tracking-widest opacity-60">0{i + 1} · {e.field}{e.featured && <span className="gold-text"> · Expérience phare</span>}</span>
                      <span className="display mt-2 block text-2xl md:text-4xl">{e.org}</span>
                      <span className="mt-2 block font-semibold">{e.role || <>Poste <Todo /></>}</span>
                      <span className="block text-sm opacity-70">{e.period || <>Période <Todo /></>}</span>
                    </span>
                    <Plus className={`shrink-0 transition-transform ${open === i ? "rotate-45" : ""}`} />
                  </button>
                  {open === i && (
                    <div className="mt-5 border-t border-current/15 pt-5">
                      {e.text && <p className="mb-4">{e.text}</p>}
                      {e.missions.length ? <ul className="flex flex-wrap gap-2">{e.missions.map((m) => <li key={m} className="rounded-full border border-current/25 px-4 py-1.5 text-sm">{m}</li>)}</ul>
                        : !e.text && <p>Missions <Todo /></p>}
                    </div>
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
