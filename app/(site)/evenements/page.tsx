import Link from "next/link";
import Calendar from "@/components/Calendar";
import { Empty, EventCard, Grid, PageHero, Section } from "@/components/ui";
import { EVENT_KINDS } from "@/lib/content";
import { list } from "@/lib/data";

export const metadata = { title: "Événements religieux", description: "Thiant annuel, Gamou, Magal de Touba, Laylatoul Qadr et Ramadan au Daara Khitmatoul Khadim." };

export default async function Page() {
  const events = await list("events", { order: [["event_date"]] });
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => !e.event_date || e.event_date >= today);
  const past = events.filter((e) => e.event_date && e.event_date < today).reverse();
  return (
    <>
      <PageHero title="Événements religieux" />
      <Section>
        <ul className="flex flex-wrap justify-center gap-3">
          {EVENT_KINDS.map((k) => <li key={k.slug}><Link href={`/evenements/${k.slug}`} className="btn btn-line">{k.label}</Link></li>)}
        </ul>
      </Section>
      <Section title="Calendrier" tone="paper"><Calendar events={events as any} today={today} /></Section>
      <Section title="À venir">{upcoming.length ? <Grid>{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</Grid> : <Empty>Aucune date confirmée pour le moment.</Empty>}</Section>
      <Section title="Événements passés" tone="paper">{past.length ? <Grid>{past.map((e) => <EventCard key={e.id} e={e} />)}</Grid> : <Empty>Les archives apparaîtront ici.</Empty>}</Section>
    </>
  );
}
