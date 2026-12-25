/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import Extras from "@/components/Extras";
import Share from "@/components/Share";
import { ArticleCard, Grid, PageHero, Prose, Section } from "@/components/ui";
import { ARTICLE_SELECT, list, one } from "@/lib/data";
import { SITE_URL, formatDate, safeUrl } from "@/lib/utils";

type P = { params: Promise<{ slug: string }> };

// Générée à la première visite, puis servie depuis le cache.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: P) {
  const a = await one("articles", { slug: (await params).slug });
  if (!a) return { title: "Article" };
  return {
    title: a.title, description: a.excerpt || undefined, alternates: { canonical: `/actualites/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.excerpt || undefined, images: a.cover_url ? [a.cover_url] : undefined },
  };
}

export default async function Page({ params }: P) {
  const a = await one("articles", { slug: (await params).slug }, ARTICLE_SELECT);
  if (!a) notFound();
  const similar = a.category_id
    ? (await list("articles", { eq: { category_id: a.category_id }, select: ARTICLE_SELECT, order: [["published_at", false]], limit: 4 })).filter((x) => x.id !== a.id).slice(0, 3)
    : [];
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, datePublished: a.published_at, dateModified: a.updated_at, image: a.cover_url || undefined, author: { "@type": "Organization", name: a.author || "Daara Khitmatoul Khadim" } };
  return (
    <>
      <PageHero title={a.title} kicker={a.category?.name} lead={[formatDate(a.published_at), a.author].filter(Boolean).join(" · ")} />
      <Section>
        <article className="mx-auto max-w-3xl space-y-8">
          {safeUrl(a.cover_url) && <img src={a.cover_url} alt={a.title} className="w-full rounded-2xl" />}
          {a.excerpt && <p className="text-lg font-medium text-deep">{a.excerpt}</p>}
          <Prose text={a.content} />
          <Share url={`${SITE_URL}/actualites/${a.slug}`} title={a.title} />
        </article>
      </Section>
      <Extras galleryId={a.gallery_id} videos={a.video_urls} title={a.title} />
      {similar.length > 0 && <Section title="Articles similaires" tone="paper"><Grid>{similar.map((x) => <ArticleCard key={x.id} a={x} />)}</Grid></Section>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
