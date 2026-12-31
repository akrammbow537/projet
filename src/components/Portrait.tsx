import Image from "next/image";
import { site } from "@/data/site";

export default function Portrait({ priority = false }: { priority?: boolean }) {
  return site.portrait ? (
    <Image src={site.portrait} alt={`Portrait de ${site.name}`} fill priority={priority} sizes="(max-width:1024px) 90vw, 40vw" className="object-cover object-top" />
  ) : (
    <div className="flex h-full flex-col items-center justify-end bg-gradient-to-b from-[#2c4874] to-[#0f1c31] text-center text-white">
      <svg viewBox="0 0 200 200" className="w-4/5 opacity-25" fill="currentColor" aria-hidden><circle cx="100" cy="65" r="42"/><path d="M20 200c0-50 35-82 80-82s80 32 80 82z"/></svg>
      <p className="absolute top-1/2 rounded-full border border-dashed border-white/60 bg-[#182B49]/80 px-4 py-2 text-xs font-bold uppercase tracking-widest">Placeholder — votre portrait</p>
    </div>
  );
}
