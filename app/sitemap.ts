import type { MetadataRoute } from "next";
import { EVENT_KINDS } from "@/lib/content";
import { list } from "@/lib/data";
import { SITE_URL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, events, activities] = await Promise.all([list("articles"), list("events"), list("activities")]);
  const paths = [
    "", "/daara", "/histoire", "/dieuwrine", "/activites", "/evenements", "/actualites", "/galerie", "/videos", "/al-khitmah-tv", "/soutenir", "/contact",
    ...EVENT_KINDS.map((k) => `/evenements/${k.slug}`),
    ...articles.map((a) => `/actualites/${a.slug}`),
    ...events.map((e) => `/evenements/edition/${e.slug}`),
    ...activities.map((a) => `/activites/${a.slug}`),
  ];
  return paths.map((p) => ({ url: SITE_URL + p }));
}
