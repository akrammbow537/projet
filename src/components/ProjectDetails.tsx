import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Img, Project } from "@/data/projects";
import { Reveal } from "./ui";

const Pic = ({ i, priority }: { i: Img; priority?: boolean }) => (
  <Image src={i.src} alt={i.alt} width={i.w} height={i.h} priority={priority} sizes="(max-width:768px) 100vw, 700px" className="h-auto w-full rounded-2xl shadow-lg" />
);

export default function ProjectDetails({ p, next }: { p: Project; next: Project }) {
  return (
    <>
      <header className="bg-[#182B49] pb-16 pt-32 text-white">
        <div className="wrap">
          <Link href="/#works" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold underline-grow"><ArrowLeft size={16} />Tous les projets</Link>
          <p className="text-xs font-bold uppercase tracking-widest text-[#E6C75B]">{p.categories.join(" · ")}</p>
          <h1 className="display mt-3 max-w-4xl text-[clamp(2rem,5vw,4rem)]">{p.title}</h1>
          {p.note && <p className="mt-5 inline-block rounded-full border border-white/30 px-4 py-2 text-sm">{p.note}</p>}
        </div>
      </header>
      <div className="wrap section">
        <div className="grid items-start gap-12 lg:grid-cols-[1.2fr_.8fr]">
          <div className="mx-auto w-full max-w-2xl"><Pic i={p.cover} priority /></div>
          <dl className="space-y-8 lg:sticky lg:top-28">
            {[["Présentation", p.summary], ["Objectif", p.objective], ["Mon rôle", p.role], ["Catégorie", p.categories.join(", ")]].map(([k, v]) => (
              <div key={k} className="border-t border-[#182B49]/15 pt-4"><dt className="mb-2 text-xs font-bold uppercase tracking-widest text-[#8a6614]">{k}</dt><dd className="text-lg">{v}</dd></div>
            ))}
          </dl>
        </div>
        {p.gallery.length > 1 && (
          <section className="mt-20"><h2 className="display mb-8 text-3xl">Galerie</h2>
            <div className="gap-6 md:columns-2">{p.gallery.map((i) => <Reveal key={i.src} className="mb-6 break-inside-avoid"><a href={i.src} target="_blank" rel="noreferrer" aria-label={`Agrandir : ${i.alt}`}><Pic i={i} /></a></Reveal>)}</div>
          </section>
        )}
        {!!p.videos?.length && (
          <section className="mt-20"><h2 className="display mb-8 text-3xl">Vidéos</h2>
            <div className="grid gap-6 md:grid-cols-2">{p.videos.map((v) => v.type === "file"
              ? <video key={v.src} src={v.src} controls preload="metadata" className="w-full rounded-2xl" aria-label={v.title} />
              : <iframe key={v.src} src={v.src} title={v.title} allow="fullscreen" loading="lazy" className="aspect-video w-full rounded-2xl" />)}</div>
          </section>
        )}
        <Link href={`/projects/${next.slug}`} className="mt-20 flex items-center justify-between gap-6 border-y border-[#182B49]/15 py-8">
          <span><span className="text-xs font-bold uppercase tracking-widest">Projet suivant</span><span className="display block text-2xl">{next.title}</span></span><ArrowRight className="shrink-0" />
        </Link>
      </div>
    </>
  );
}
