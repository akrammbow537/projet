import Link from "next/link";
import { HandHeart, Package, Users, Wrench } from "lucide-react";
import { PageHero, Prose, Section } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { safeUrl } from "@/lib/utils";

export const metadata = { title: "Soutenir le Daara", description: "Contribuer aux activités et projets du Daara Khitmatoul Khadim." };

export default async function Page() {
  const s = await getSettings();
  const ways = [
    [HandHeart, "Contribution financière", "Participez par Wave, au montant de votre choix."],
    [Package, "Soutien matériel", "Proposez du matériel utile aux activités et aux cérémonies."],
    [Wrench, "Accompagnement des projets", "Mettez vos compétences au service d'un projet du Daara."],
    [Users, "Participation aux activités", "Rejoignez les rencontres et donnez de votre temps."],
  ] as const;
  return (
    <>
      <PageHero title="Soutenir le Daara" />
      <Section>
        <div className="mx-auto max-w-3xl text-center text-lg"><Prose text={s["support.text"]} /></div>
        {safeUrl(s["site.wave"]) && (
          <div className="mt-8 text-center">
            <a href={s["site.wave"]} target="_blank" rel="noopener noreferrer" className="btn !px-8 !py-4 !text-base">CONTRIBUER AVEC WAVE</a>
            <p className="mt-3 text-sm text-muted">Le paiement se fait sur la page officielle de Wave. Ce site n&apos;enregistre ni ne confirme aucune transaction.</p>
          </div>
        )}
      </Section>
      <Section title="Les façons d'aider" tone="paper">
        <div className="grid gap-5 sm:grid-cols-2">
          {ways.map(([Icon, title, text]) => <div key={title} className="card p-6"><Icon className="text-primary" /><h3 className="mt-3 text-lg font-semibold text-deep">{title}</h3><p className="mt-1 text-muted">{text}</p></div>)}
        </div>
        <div className="mt-8 text-center"><Link href="/contact" className="btn btn-line">Proposer une aide</Link></div>
      </Section>
    </>
  );
}
