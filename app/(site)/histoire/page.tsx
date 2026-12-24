import Lightbox from "@/components/Lightbox";
import { Empty, PageHero, Prose, Section } from "@/components/ui";
import { getSettings, list } from "@/lib/data";

export const metadata = { title: "Notre histoire", description: "Créé en 2011 sous le ndiguel de Serigne Sidy Makhtar Backé : l'histoire du Daara Khitmatoul Khadim." };

export default async function Page() {
  const s = await getSettings();
  const [steps, photos, testimonials] = await Promise.all([
    list("historical_milestones", { order: [["position"]] }),
    list("media", { eq: { category: "archives" }, order: [["year"]] }),
    list("testimonials"),
  ]);
  return (
    <>
      <PageHero title="NOTRE HISTOIRE, NOTRE HÉRITAGE" lead={s["history.intro"]} />
      <Section title="Pourquoi le Daara a été créé"><div className="mx-auto max-w-3xl text-lg"><Prose text={s["history.reason"]} /></div></Section>
      <Section title="Chronologie" tone="paper">
        <ol className="relative mx-auto max-w-3xl border-l-2 border-accent">
          {steps.map((m) => (
            <li key={m.id} className="relative mb-8 pl-8 last:mb-0">
              <span className="absolute -left-[9px] top-1.5 h-4 w-4 rotate-45 bg-primary" aria-hidden="true" />
              <p className="font-title text-xl font-bold text-primary">{m.period}</p>
              <h3 className="font-semibold text-deep">{m.title}</h3>
              <p className="mt-1 text-muted">{m.description}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Archives">{photos.length ? <Lightbox photos={photos as any} /> : <Empty>Les photographies d&apos;archives seront ajoutées prochainement.</Empty>}</Section>
      <Section title="Témoignages" tone="paper">
        {testimonials.length ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {testimonials.map((t) => <figure key={t.id} className="card p-6"><blockquote className="whitespace-pre-line">{t.content}</blockquote><figcaption className="mt-3 font-semibold text-primary">{t.author}</figcaption></figure>)}
          </div>
        ) : <Empty>Les témoignages validés seront publiés ici.</Empty>}
      </Section>
    </>
  );
}
