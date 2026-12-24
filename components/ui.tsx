/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { formatDate, safeUrl } from "@/lib/utils";
import Reveal from "./Reveal";

type Row = Record<string, any>;

export function PageHero({ title, lead, kicker }: { title: string; lead?: string; kicker?: string }) {
  return (
    <div className="bg-gradient-to-br from-deep to-primary text-white">
      <div className="pattern">
        <div className="wrap py-14 text-center sm:py-20">
          {kicker && <p className="mb-2 text-sm font-medium text-soft">{kicker}</p>}
          <h1 className="text-3xl font-bold text-balance sm:text-5xl">{title}</h1>
          {lead && <p className="mx-auto mt-4 max-w-2xl text-soft">{lead}</p>}
        </div>
      </div>
    </div>
  );
}

export function Section({ title, tone = "white", children, action }: { title?: string; tone?: "white" | "paper" | "soft"; children: React.ReactNode; action?: { href: string; label: string } }) {
  const bg = { white: "bg-white", paper: "bg-paper", soft: "bg-soft" }[tone];
  return (
    <section className={`${bg} py-14 sm:py-20`}>
      <div className="wrap">
        <Reveal>
          {title && (
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold text-deep text-balance sm:text-3xl">{title}</h2>
              <div className="mx-auto mt-4 flex w-32 items-center gap-2" aria-hidden="true">
                <span className="h-px flex-1 bg-accent" /><span className="h-2.5 w-2.5 rotate-45 bg-accent" /><span className="h-px flex-1 bg-accent" />
              </div>
            </div>
          )}
          {children}
          {action && <div className="mt-10 text-center"><Link href={action.href} className="btn btn-line">{action.label}</Link></div>}
        </Reveal>
      </div>
    </section>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="empty">{children}</p>;

/** Texte simple : paragraphes séparés par une ligne vide, « ## » pour un sous-titre. Aucun HTML n'est interprété. */
export function Prose({ text, empty = "Ce contenu sera publié prochainement." }: { text?: string | null; empty?: string }) {
  if (!text?.trim()) return <Empty>{empty}</Empty>;
  return (
    <div className="space-y-4 leading-relaxed">
      {text.split(/\n\s*\n/).map((p, i) => p.startsWith("## ")
        ? <h3 key={i} className="pt-3 text-xl font-semibold text-deep">{p.slice(3)}</h3>
        : <p key={i} className="whitespace-pre-line">{p}</p>)}
    </div>
  );
}

export function Cover({ src, alt, logo = "/images/logo.png", className = "aspect-[16/10]" }: { src?: string | null; alt: string; logo?: string; className?: string }) {
  return safeUrl(src || "")
    ? <img src={src!} alt={alt} loading="lazy" className={`w-full object-cover ${className}`} />
    : <div className={`pattern flex w-full items-center justify-center bg-primary ${className}`}><img src={logo} alt="" loading="lazy" className="h-24 w-24 rounded-full bg-white p-1" /></div>;
}

export function ArticleCard({ a }: { a: Row }) {
  return (
    <article className="card flex flex-col">
      <Cover src={a.cover_url} alt={a.title} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-primary">{a.category?.name}<span className="font-normal text-muted"> · {formatDate(a.published_at)}</span></p>
        <h3 className="mt-2 text-lg font-semibold text-deep">{a.title}</h3>
        <p className="mt-2 flex-1 text-sm text-muted">{a.excerpt}</p>
        <Link href={`/actualites/${a.slug}`} className="mt-4 text-sm font-semibold text-primary hover:underline">Lire l&apos;article →</Link>
      </div>
    </article>
  );
}

export function EventCard({ e }: { e: Row }) {
  return (
    <article className="card flex flex-col">
      <Cover src={e.poster_url} alt={e.title} />
      <div className="flex-1 p-5">
        <h3 className="text-lg font-semibold text-deep">{e.title}</h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-primary"><CalendarDays size={15} />{e.event_date ? formatDate(e.event_date) : "Date à confirmer"}{e.start_time ? ` à ${e.start_time.slice(0, 5)}` : ""}</p>
        {e.location && <p className="mt-1 flex items-center gap-2 text-sm text-muted"><MapPin size={15} />{e.location}</p>}
        <Link href={`/evenements/edition/${e.slug}`} className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Voir le détail →</Link>
      </div>
    </article>
  );
}

export const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
