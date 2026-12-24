import { Cover, PageHero, Prose, Section } from "@/components/ui";
import Video from "@/components/Video";
import { getSettings } from "@/lib/data";
import { youtubeId } from "@/lib/utils";

export const metadata = { title: "Le Dieuwrine Serigne Talla Khouma", description: "Serigne Talla Khouma, Dieuwrine du Daara Khitmatoul Khadim de Rufisque." };

export default async function Page() {
  const s = await getSettings();
  const video = youtubeId(s["dieuwrine.video"]);
  return (
    <>
      <PageHero title={s["dieuwrine.name"]} kicker={s["dieuwrine.role"]} />
      <Section>
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <div className="self-start overflow-hidden rounded-t-[999px] rounded-b-2xl border-4 border-soft">
            <Cover src={s["dieuwrine.photo"]} alt={s["dieuwrine.name"]} logo={s["site.logo"]} className="aspect-[3/4]" />
          </div>
          <div className="space-y-8">
            {[["presentation", "Présentation"], ["biography", "Biographie"], ["path", "Parcours"], ["commitment", "Engagement"], ["vision", "Vision"], ["message", "Message officiel"]].map(([k, label]) => (
              <div key={k}><h2 className="mb-2 text-2xl font-bold text-deep">{label}</h2><Prose text={s[`dieuwrine.${k}`]} /></div>
            ))}
          </div>
        </div>
      </Section>
      <Section title="Message vidéo" tone="paper">
        <div className="mx-auto max-w-3xl">{video ? <Video id={video} title={`Message de ${s["dieuwrine.name"]}`} /> : <p className="empty">Le message vidéo sera publié prochainement.</p>}</div>
      </Section>
    </>
  );
}
