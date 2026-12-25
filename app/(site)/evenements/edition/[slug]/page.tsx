/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import Extras from "@/components/Extras";
import Share from "@/components/Share";
import { PageHero, Prose, Section } from "@/components/ui";
import { one } from "@/lib/data";
import { SITE_URL, formatDate, safeUrl } from "@/lib/utils";

type P = { params: Promise<{ slug: string }> };

// Générée à la première visite, puis servie depuis le cache.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: P) {
  const e = await one("events", { slug: (await params).slug });
  return { title: e?.title || "Événement", description: e?.description?.slice(0, 160) || undefined, openGraph: e?.poster_url ? { images: [e.poster_url] } : undefined };
}

export default async function Page({ params }: P) {
  const e = await one("events", { slug: (await params).slug });
  if (!e) notFound();
  const when = e.event_date ? formatDate(e.event_date) + (e.start_time ? ` à ${e.start_time.slice(0, 5)}` : "") : "Date à confirmer";
  return (
    <>
      <PageHero title={e.title} kicker={when} lead={e.location} />
      <Section action={{ href: "/evenements", label: "Tous les événements" }}>
        <div className="mx-auto max-w-3xl space-y-8">
          {safeUrl(e.poster_url) && <img src={e.poster_url} alt={`Affiche : ${e.title}`} className="mx-auto max-h-[700px] rounded-2xl" />}
          {e.description && <Prose text={e.description} />}
          <div><h2 className="mb-2 text-2xl font-bold text-deep">Programme</h2><Prose text={e.program} empty="Le programme sera communiqué prochainement." /></div>
          <Share url={`${SITE_URL}/evenements/edition/${e.slug}`} title={e.title} />
        </div>
      </Section>
      <Extras galleryId={e.gallery_id} videos={e.video_urls} title={e.title} />
    </>
  );
}
