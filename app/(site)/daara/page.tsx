import { PageHero, Prose, Section } from "@/components/ui";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Présentation du Daara", description: "Présentation, origines, mission et valeurs du Daara Khitmatoul Khadim de Rufisque." };

export default async function Page() {
  const s = await getSettings();
  const blocks = [["presentation", "Présentation générale"], ["origins", "Origines"], ["mission", "Mission"], ["vision", "Vision"], ["goals", "Objectifs"], ["values", "Valeurs"], ["commitment", "Engagement spirituel"], ["service", "Le service de Serigne Touba"]];
  return (
    <>
      <PageHero title="Notre Daara" lead={s["home.mission"]} />
      <Section action={{ href: "/activites", label: "Découvrir nos activités" }}>
        <div className="mx-auto max-w-3xl space-y-10">
          {blocks.map(([k, label]) => (
            <div key={k}>
              <h2 className="mb-3 border-l-4 border-accent pl-3 text-2xl font-bold text-deep">{label}</h2>
              <Prose text={s[`daara.${k}`]} />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
