import Link from "next/link";
import { Cover, Grid, PageHero, Section } from "@/components/ui";
import { list } from "@/lib/data";

export const metadata = { title: "Nos activités", description: "Enseignement, Coran, zikr, causeries et actions sociales du Daara Khitmatoul Khadim." };

export default async function Page() {
  const rows = await list("activities", { order: [["position"]] });
  return (
    <>
      <PageHero title="Nos activités" />
      <Section>
        <Grid>
          {rows.map((a) => (
            <Link key={a.id} href={`/activites/${a.slug}`} className="card block">
              <Cover src={a.image_url} alt={a.title} />
              <div className="p-5"><h2 className="text-lg font-semibold text-deep">{a.title}</h2><p className="mt-2 line-clamp-3 text-sm text-muted">{a.description}</p></div>
            </Link>
          ))}
        </Grid>
      </Section>
    </>
  );
}
