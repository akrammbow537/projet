import Link from "next/link";
import Lightbox from "@/components/Lightbox";
import { Empty, PageHero, Section } from "@/components/ui";
import { PHOTO_CATEGORIES } from "@/lib/content";
import { list } from "@/lib/data";

export const metadata = { title: "Galerie photos", description: "Photographies des événements et activités du Daara Khitmatoul Khadim." };
type P = { searchParams: Promise<{ categorie?: string; annee?: string }> };

export default async function Page({ searchParams }: P) {
  const { categorie = "", annee = "" } = await searchParams;
  const all = await list("media", { order: [["year", false], ["created_at", false]] });
  const years = [...new Set(all.map((p) => p.year).filter(Boolean))];
  const photos = all.filter((p) => (!categorie || p.category === categorie) && (!annee || String(p.year) === annee));
  const href = (c: string, y: string) => "/galerie?" + new URLSearchParams(Object.entries({ categorie: c, annee: y }).filter(([, v]) => v));
  const chip = (on: boolean) => `chip block ${on ? "chip-on" : ""}`;
  return (
    <>
      <PageHero title="Galerie photos" />
      <Section>
        <ul className="mb-4 flex flex-wrap justify-center gap-2">
          <li><Link href={href("", annee)} className={chip(!categorie)}>Toutes</Link></li>
          {PHOTO_CATEGORIES.map(([k, l]) => <li key={k}><Link href={href(k, annee)} className={chip(categorie === k)}>{l}</Link></li>)}
        </ul>
        {years.length > 0 && (
          <ul className="mb-8 flex flex-wrap justify-center gap-2">
            <li><Link href={href(categorie, "")} className={chip(!annee)}>Toutes les années</Link></li>
            {years.map((y) => <li key={y}><Link href={href(categorie, String(y))} className={chip(annee === String(y))}>{y}</Link></li>)}
          </ul>
        )}
        {photos.length ? <Lightbox key={categorie + annee} photos={photos as any} /> : <Empty>Aucune photo dans cette sélection pour le moment.</Empty>}
      </Section>
    </>
  );
}
