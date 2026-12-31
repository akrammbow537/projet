import { ArrowUpRight } from "lucide-react";
import { socials } from "@/data/socials";
import SocialIcon from "./SocialIcon";
import { Heading } from "./ui";

export default function Socials() {
  return (
    <section className="section bg-[#F3F5F9]">
      <div className="wrap">
        <Heading kicker="Réseaux sociaux" title="Restons connectés." />
        <ul>{socials.map((s) => (
          <li key={s.label}><a href={s.url} target="_blank" rel="noreferrer" className="group flex items-center gap-4 border-t border-[#182B49]/15 px-2 py-6 transition-all hover:bg-[#182B49] hover:px-6 hover:text-white">
            <SocialIcon id={s.id} size={26} />
            <span className="display flex-1 text-xl md:text-4xl">{s.label}</span>
            <span className="hidden text-sm opacity-70 sm:block">{s.handle}</span>
            <ArrowUpRight className="transition group-hover:rotate-45" />
          </a></li>
        ))}</ul>
      </div>
    </section>
  );
}
