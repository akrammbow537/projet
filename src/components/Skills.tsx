import { Clapperboard, Megaphone, PenTool, Sparkles } from "lucide-react";
import { skills } from "@/data/skills";
import { Heading, Reveal } from "./ui";

const icons = { pen: PenTool, motion: Sparkles, video: Clapperboard, com: Megaphone };

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="wrap">
        <Heading kicker="Expertise" title="Mes compétences." />
        <div className="grid gap-5 md:grid-cols-2">
          {skills.map((s, i) => { const I = icons[s.icon]; const dark = i === 0 || i === 3; return (
            <Reveal key={s.n} delay={(i % 2) * 0.1}>
              <article className={`group relative h-full overflow-hidden rounded-3xl p-7 md:p-10 ${dark ? "bg-[#182B49] text-white" : "border border-[#182B49]/15"}`}>
                <span className="display absolute -right-2 -top-4 text-[8rem] opacity-[.07]">{s.n}</span>
                <span className="mb-8 inline-grid h-16 w-16 place-items-center rounded-2xl text-[#182B49] gold-bg transition-transform group-hover:-rotate-12 group-hover:scale-110"><I size={28} /></span>
                <h3 className="display mb-5 text-2xl md:text-3xl">{s.title}</h3>
                <ul className="flex flex-wrap gap-2">{s.items.map((x) => <li key={x} className="rounded-full border border-current/20 px-4 py-1.5 text-sm transition hover:-translate-y-0.5 hover:border-[#B58A25]">{x}</li>)}</ul>
              </article>
            </Reveal>
          ); })}
        </div>
      </div>
    </section>
  );
}
