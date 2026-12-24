import Link from "next/link";
import Video from "@/components/Video";
import { Empty, Grid, PageHero, Section } from "@/components/ui";
import { VIDEO_CATEGORIES } from "@/lib/content";
import { getSettings, list } from "@/lib/data";
import { youtubeId } from "@/lib/utils";

export const metadata = { title: "AL KHITMAH TV", description: "AL KHITMAH TV, la chaîne religieuse et culturelle du Daara Khitmatoul Khadim." };

export default async function Page() {
  const [s, all] = await Promise.all([getSettings(), list("video_contents", { order: [["featured", false], ["published_at", false]], limit: 7 })]);
  const [main, ...others] = all.filter((v) => youtubeId(v.youtube_url));
  return (
    <>
      <PageHero title="AL KHITMAH TV" lead="Notre plateforme de diffusion religieuse et culturelle." />
      <Section>
        <div className="mx-auto max-w-4xl text-center">
          {main ? <><Video id={youtubeId(main.youtube_url)!} title={main.title} thumbnail={main.thumbnail_url} /><h2 className="mt-4 text-2xl font-bold text-deep">{main.title}</h2><p className="text-muted">{main.description}</p></> : <Empty>La vidéo à la une sera bientôt disponible.</Empty>}
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={s["site.youtube"]} target="_blank" rel="noopener noreferrer" className="btn">S&apos;abonner sur YouTube</a>
            <a href={s["site.tiktok"]} target="_blank" rel="noopener noreferrer" className="btn btn-line">Nous suivre sur TikTok</a>
          </div>
        </div>
      </Section>
      {others.length > 0 && <Section title="Dernières vidéos" tone="paper" action={{ href: "/videos", label: "Toutes les vidéos" }}><Grid>{others.map((v) => <div key={v.id}><Video id={youtubeId(v.youtube_url)!} title={v.title} thumbnail={v.thumbnail_url} /><p className="mt-2 font-semibold text-deep">{v.title}</p></div>)}</Grid></Section>}
      <Section title="Nos rubriques">
        <ul className="flex flex-wrap justify-center gap-3">{VIDEO_CATEGORIES.map(([k, l]) => <li key={k}><Link href={`/videos?categorie=${k}`} className="btn btn-line">{l}</Link></li>)}</ul>
      </Section>
    </>
  );
}
