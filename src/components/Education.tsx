import { GraduationCap } from "lucide-react";
import { Heading, Reveal } from "./ui";

export default function Education() {
  return (
    <section className="section">
      <div className="wrap">
        <Heading kicker="Formation" title="Apprendre, toujours." />
        <Reveal>
          <article className="flex max-w-3xl flex-col gap-6 rounded-3xl border border-[#182B49]/15 p-8 shadow-xl sm:flex-row sm:items-center">
            <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full gold-bg"><GraduationCap size={36} /></span>
            <div><h3 className="display text-2xl">Multimédia, Internet et Communication</h3><p className="mt-2 text-lg">Université numérique Cheikh Hamidou Kane (UN-CHK)</p></div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
