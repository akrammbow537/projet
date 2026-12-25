/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import Extras from "@/components/Extras";
import { PageHero, Prose, Section } from "@/components/ui";
import { list, one } from "@/lib/data";
import { safeUrl } from "@/lib/utils";

type P = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await list("activities")).map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: P) {
  const a = await one("activities", { slug: (await params).slug });
  return { title: a?.title || "Activité", description: a?.description?.slice(0, 160) || undefined };
}

export default async function Page({ params }: P) {
  const a = await one("activities", { slug: (await params).slug });
  if (!a) notFound();
  return (
    <>
      <PageHero title={a.title} kicker="Nos activités" />
      <Section action={{ href: "/activites", label: "Toutes les activités" }}>
        <div className="mx-auto max-w-3xl">
          {safeUrl(a.image_url) && <img src={a.image_url} alt={a.title} className="mb-8 w-full rounded-2xl" />}
          <Prose text={a.description} empty="La présentation de cette activité sera publiée prochainement." />
        </div>
      </Section>
      <Extras galleryId={a.gallery_id} videos={a.video_urls} title={a.title} />
    </>
  );
}
