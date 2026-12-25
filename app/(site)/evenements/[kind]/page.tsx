import { notFound } from "next/navigation";
import Lightbox from "@/components/Lightbox";
import { Empty, EventCard, Grid, PageHero, Prose, Section } from "@/components/ui";
import { EVENT_KINDS } from "@/lib/content";
import { getSettings, list } from "@/lib/data";

type P = { params: Promise<{ kind: string }> };
const find = async (params: P["params"]) => { const { kind } = await params; return EVENT_KINDS.find((k) => k.slug === kind); };

export const generateStaticParams = () => EVENT_KINDS.map((k) => ({ kind: k.slug }));

export async function generateMetadata({ params }: P) {
  const k = await find(params);
  return { title: k ? `${k.label} – Khitmatoul Khadim` : "Événement" };
}

export default async function Page({ params }: P) {
  const k = await find(params);
  if (!k) notFound();
  const [s, events, photos] = await Promise.all([
    getSettings(),
    list("events", { eq: { kind: k.slug }, order: [["event_date", false]] }),
    list("media", { eq: { category: k.slug }, order: [["created_at", false]] }),
  ]);
  return (
    <>
      <PageHero title={k.label} kicker="Événements religieux" />
      <Section>
        <div className="mx-auto max-w-3xl space-y-8">
          {k.sections.map(([key, label]) => <div key={key}><h2 className="mb-2 text-2xl font-bold text-deep">{label}</h2><Prose text={s[`${k.slug}.${key}`]} /></div>)}
        </div>
      </Section>
      <Section title="Programmes et éditions" tone="paper">{events.length ? <Grid>{events.map((e) => <EventCard key={e.id} e={e} />)}</Grid> : <Empty>Les programmes, affiches et archives seront publiés après validation.</Empty>}</Section>
      <Section title="Galerie" action={{ href: "/evenements", label: "Tous les événements" }}>{photos.length ? <Lightbox photos={photos as any} /> : <Empty>Les photos seront ajoutées prochainement.</Empty>}</Section>
    </>
  );
}
