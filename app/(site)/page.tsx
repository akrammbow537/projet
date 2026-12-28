/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { CalendarDays, Heart, MapPin, UserRound } from "lucide-react";
import { ArticleCard, Cover, Empty, EventCard, Grid, Section } from "@/components/ui";
import Banners from "@/components/Banners";
import Install from "@/components/Install";
import QuickLinks from "@/components/QuickLinks";
import Lightbox from "@/components/Lightbox";
import Video from "@/components/Video";
import { EVENT_KINDS } from "@/lib/content";
import { ARTICLE_SELECT, getSettings, list } from "@/lib/data";
import { safeUrl, youtubeId } from "@/lib/utils";

export default async function Home() {
  const s = await getSettings();
  const [articles, events, photos, videos] = await Promise.all([
    list("articles", { select: ARTICLE_SELECT, order: [["published_at", false]], limit: 3 }),
    list("events", { order: [["event_date", false]], limit: 3 }),
    list("media", { order: [["created_at", false]], limit: 8 }),
    list("video_contents", { order: [["featured", false], ["published_at", false]], limit: 3 }),
  ]);
  return (
    <>
      <div className="relative isolate flex min-h-[calc(100svh-8.5rem)] items-center overflow-hidden text-white lg:min-h-[720px]">
        <img src={s["site.hero_image"]} alt={s["home.hero_credit"]} fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-deep/75 via-deep/45 to-deep/85" />
        <div className="wrap py-16 text-center motion-safe:animate-[rise_.9s_ease-out]">
          <img src={s["site.logo"]} alt="" className="mx-auto mb-6 h-28 w-28 rounded-full bg-white p-1 shadow-2xl sm:h-36 sm:w-36" />
          <p className="font-arabic text-2xl sm:text-3xl" dir="rtl" lang="ar">{s["home.arabic"]}</p>
          <p className="mt-1 text-xs tracking-widest text-soft">{s["home.motto"]}</p>
          <h1 className="mt-5 text-4xl font-bold leading-tight text-balance sm:text-6xl">{s["site.name"]}</h1>
          <p className="mt-4 text-lg font-medium sm:text-2xl" lang="wo">{s["home.welcome"]}</p>
          <p className="mx-auto mt-3 max-w-2xl text-soft">{s["home.mission"]}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/histoire" className="btn btn-white">Découvrir notre histoire</Link>
            <Link href="/evenements" className="btn border border-white bg-transparent">Nos événements</Link>
          </div>
          <div className="mt-3 flex justify-center"><Install className="btn border border-white bg-transparent" /></div>
        </div>
        <p className="absolute bottom-2 right-3 text-[11px] text-white/70">{s["home.hero_credit"]}</p>
      </div>

      <div className="bg-paper py-6">
        <div className="wrap">
          <h2 className="sr-only">Accès rapide</h2>
          <QuickLinks items={[
            { href: "/evenements", label: "Événements", hint: "Dates et calendrier", icon: "events" },
            { href: "/actualites", label: "Actualités", hint: "Nouvelles du Daara", icon: "news" },
            { href: "/al-khitmah-tv", label: "AL KHITMAH TV", hint: "Nos vidéos", icon: "videos" },
            { href: "/membres", label: "Espace membres", hint: "Se connecter", icon: "member" },
          ]} />
        </div>
      </div>

      <Banners placement="accueil" />

      <Section title="BIENVENUE AU DAARA KHITMATOUL KHADIM" action={{ href: "/daara", label: "Découvrir la présentation complète" }}>
        <p className="mx-auto max-w-3xl text-center text-lg leading-relaxed">{s["home.intro"]}</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            [CalendarDays, "2011", "Année de création"],
            [MapPin, "Rufisque", "Cité Babou Salam, Sénégal"],
            [UserRound, s["dieuwrine.name"], "Dieuwrine"],
          ].map(([Icon, value, label]: any) => (
            <div key={label} className="rounded-2xl bg-soft p-6 text-center">
              <Icon className="mx-auto text-primary" />
              <p className="mt-3 font-title text-2xl font-bold text-deep">{value}</p>
              <p className="text-sm text-muted">{label}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Le Dieuwrine" tone="paper">
        <div className="card mx-auto grid max-w-4xl md:grid-cols-[2fr_3fr]">
          <Cover src={s["dieuwrine.photo"]} alt={s["dieuwrine.name"]} logo={s["site.logo"]} className="h-full min-h-64" />
          <div className="p-7">
            <h3 className="text-2xl font-bold text-deep">{s["dieuwrine.name"]}</h3>
            <p className="text-sm font-semibold text-primary">{s["dieuwrine.role"]}</p>
            <p className="mt-4 line-clamp-6 whitespace-pre-line text-muted">{s["dieuwrine.message"] || s["dieuwrine.presentation"] || "Le message officiel et la biographie seront publiés prochainement."}</p>
            <Link href="/dieuwrine" className="btn btn-line mt-6">En savoir plus</Link>
          </div>
        </div>
      </Section>

      <Section title="Nos événements" action={{ href: "/evenements", label: "Tous les événements et le calendrier" }}>
        <ul className="flex flex-wrap justify-center gap-3">
          {EVENT_KINDS.map((k) => <li key={k.slug}><Link href={`/evenements/${k.slug}`} className="block rounded-t-[999px] rounded-b-xl bg-gradient-to-b from-primary to-deep px-6 pb-4 pt-8 text-center font-title font-semibold text-white transition hover:-translate-y-1">{k.label}</Link></li>)}
        </ul>
        {events.length > 0 && <div className="mt-10"><Grid>{events.map((e) => <EventCard key={e.id} e={e} />)}</Grid></div>}
      </Section>

      <Section title="Actualités récentes" tone="paper" action={{ href: "/actualites", label: "Toutes les actualités" }}>
        {articles.length ? <Grid>{articles.map((a) => <ArticleCard key={a.id} a={a} />)}</Grid> : <Empty>Les premières actualités seront publiées prochainement.</Empty>}
      </Section>

      <Section title="Galerie" action={{ href: "/galerie", label: "Voir la galerie" }}>
        {photos.length ? <Lightbox photos={photos as any} /> : <Empty>Les photographies des activités du Daara seront ajoutées prochainement.</Empty>}
      </Section>

      <Section title="AL KHITMAH TV" tone="soft">
        <p className="mx-auto mb-8 max-w-2xl text-center">Notre chaîne religieuse et culturelle.</p>
        {videos.length > 0 && <Grid>{videos.map((v) => youtubeId(v.youtube_url) && <div key={v.id}><Video id={youtubeId(v.youtube_url)!} title={v.title} thumbnail={v.thumbnail_url} /><p className="mt-2 font-semibold text-deep">{v.title}</p></div>)}</Grid>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={s["site.youtube"]} target="_blank" rel="noopener noreferrer" className="btn">Visiter la chaîne YouTube</a>
          <Link href="/al-khitmah-tv" className="btn btn-line">Découvrir AL KHITMAH TV</Link>
        </div>
      </Section>

      <section className="bg-gradient-to-br from-primary to-deep text-white">
        <div className="pattern">
          <div className="wrap py-16 text-center">
            <Heart className="mx-auto" />
            <h2 className="mt-3 text-3xl font-bold">Soutenir le Daara</h2>
            <p className="mx-auto mt-3 max-w-2xl text-soft">{s["support.text"]}</p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              {safeUrl(s["site.wave"]) && <a href={s["site.wave"]} target="_blank" rel="noopener noreferrer" className="btn btn-white">CONTRIBUER AVEC WAVE</a>}
              <Link href="/soutenir" className="btn border border-white bg-transparent">Autres façons d&apos;aider</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
