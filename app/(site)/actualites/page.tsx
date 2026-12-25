import Link from "next/link";
import { ArticleCard, Empty, Grid, PageHero, Section } from "@/components/ui";
import { PAGE_SIZE, configured, list, searchArticles } from "@/lib/data";

export const metadata = { title: "Actualités", description: "Actualités et communiqués officiels du Daara Khitmatoul Khadim." };
type P = { searchParams: Promise<{ q?: string; categorie?: string; page?: string }> };

export default async function Page({ searchParams }: P) {
  const sp = await searchParams;
  const q = String(sp.q || ""), cat = String(sp.categorie || "");
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const [{ rows, count }, categories, recent] = await Promise.all([
    searchArticles(q, cat, page),
    list("categories", { order: [["position"]] }),
    list("articles", { order: [["published_at", false]], limit: 5 }),
  ]);
  const pages = Math.ceil(count / PAGE_SIZE);
  const href = (o: Record<string, string>) => "/actualites?" + new URLSearchParams(Object.entries({ q, categorie: cat, ...o }).filter(([, v]) => v));
  return (
    <>
      <PageHero title="Actualités" lead="Les nouvelles et communiqués officiels du Daara." />
      <Section>
        {configured && (
        <form action="/actualites" className="mx-auto mb-6 flex max-w-xl gap-2" role="search">
          <input name="q" defaultValue={q} placeholder="Rechercher une actualité" aria-label="Rechercher" className="input" />
          {cat && <input type="hidden" name="categorie" value={cat} />}
          <button className="btn">Chercher</button>
        </form>
        )}
        <ul className="mb-10 flex flex-wrap justify-center gap-2">
          <li><Link href={href({ categorie: "", page: "" })} className={`chip block ${!cat ? "chip-on" : ""}`}>Toutes</Link></li>
          {categories.map((c) => <li key={c.id}><Link href={href({ categorie: c.slug, page: "" })} className={`chip block ${cat === c.slug ? "chip-on" : ""}`}>{c.name}</Link></li>)}
        </ul>
        {rows.length ? <Grid>{rows.map((a) => <ArticleCard key={a.id} a={a} />)}</Grid> : <Empty>{q || cat ? "Aucun article ne correspond à votre recherche." : "Les premières actualités seront publiées prochainement."}</Empty>}
        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
            {page > 1 && <Link className="chip" href={href({ page: String(page - 1) })}>← Précédent</Link>}
            <span className="text-sm">Page {page} sur {pages}</span>
            {page < pages && <Link className="chip" href={href({ page: String(page + 1) })}>Suivant →</Link>}
          </nav>
        )}
        {recent.length > 0 && (
          <aside className="mt-14 rounded-2xl bg-soft p-6">
            <h2 className="mb-3 text-lg font-bold text-deep">Articles récents</h2>
            <ul className="space-y-2">{recent.map((a) => <li key={a.id}><Link className="hover:underline" href={`/actualites/${a.slug}`}>{a.title}</Link></li>)}</ul>
          </aside>
        )}
      </Section>
    </>
  );
}
