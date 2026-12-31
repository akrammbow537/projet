import { software } from "@/data/skills";
import { Heading, Reveal } from "./ui";

export default function Software() {
  return (
    <section className="section bg-[#182B49] text-white">
      <div className="wrap">
        <Heading kicker="Logiciels & outils" title="Mon atelier créatif." />
        {software.map((g) => (
          <div key={g.group} className="mb-10 last:mb-0">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[.25em] text-[#E6C75B]">{g.group}</h3>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {g.tools.map((t, i) => (
                <li key={t.name}><Reveal delay={i * 0.05} className="h-full">
                  <div className="h-full rounded-2xl border border-white/15 bg-white/5 p-5 transition hover:-translate-y-2 hover:bg-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {t.logo ? <img src={t.logo} alt="" className="h-14 w-14" /> : <span aria-hidden className="display grid h-14 w-14 place-items-center rounded-xl border-2 text-xl" style={{ color: t.color, borderColor: t.color }}>{t.mono}</span>}
                    <p className="mt-4 text-sm font-semibold">{t.name}</p>
                  </div>
                </Reveal></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
