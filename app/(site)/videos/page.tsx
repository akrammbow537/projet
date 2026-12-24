import Link from "next/link";
import Video from "@/components/Video";
import { Empty, Grid, PageHero, Section } from "@/components/ui";
import { VIDEO_CATEGORIES } from "@/lib/content";
import { getSettings, list } from "@/lib/data";
import { formatDate, youtubeId } from "@/lib/utils";

export const metadata = { title: "Vidéos", description: "Archives vidéo du Daara Khitmatoul Khadim : conférences, cérémonies, reportages." };
type P = { searchParams: Promise<{ categorie?: string }> };

export default async function Page({ searchParams }: P) {
  const { categorie = "" } = await searchParams;
  const [s, all] = await Promise.all([getSettings(), list("video_contents", { order: [["published_at", false]] })]);
  const videos = all.filter((v) => (!categorie || v.category === categorie) && youtubeId(v.youtube_url));
  return (
    <>
      <PageHero title="Vidéos" lead="Les archives vidéo du Daara." />
      <Section action={{ href: "/al-khitmah-tv", label: "AL KHITMAH TV" }}>
        <ul className="mb-8 flex flex-wrap justify-center gap-2">
          <li><Link href="/videos" className={`chip block ${!categorie ? "chip-on" : ""}`}>Toutes</Link></li>
          {VIDEO_CATEGORIES.map(([k, l]) => <li key={k}><Link href={`/videos?categorie=${k}`} className={`chip block ${categorie === k ? "chip-on" : ""}`}>{l}</Link></li>)}
        </ul>
        {videos.length ? (
          <Grid>{videos.map((v) => (
            <article key={v.id}>
              <Video id={youtubeId(v.youtube_url)!} title={v.title} thumbnail={v.thumbnail_url} />
              <h2 className="mt-2 font-semibold text-deep">{v.title}</h2>
              <p className="text-xs text-muted">{formatDate(v.published_at)}</p>
              <p className="mt-1 text-sm text-muted">{v.description}</p>
            </article>
          ))}</Grid>
        ) : <Empty>Aucune vidéo publiée ici pour le moment. <a className="underline" href={s["site.youtube"]} target="_blank" rel="noopener noreferrer">Voir la chaîne YouTube</a></Empty>}
      </Section>
    </>
  );
}
