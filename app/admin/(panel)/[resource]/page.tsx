/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { BulkUpload } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { PHOTO_CATEGORIES } from "@/lib/content";
import { RESOURCES } from "@/lib/resources";

type P = { params: Promise<{ resource: string }>; searchParams: Promise<{ ok?: string; erreur?: string; page?: string }> };

export default async function Page({ params, searchParams }: P) {
  const { resource } = await params;
  const r = RESOURCES[resource];
  if (!r) notFound();
  const { db } = await requireStaff(r.roles);
  const sp = await searchParams;
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const { data, count } = await db.from(r.table).select("*", { count: "exact" }).order(r.order[0], { ascending: r.order[1] }).range((page - 1) * 40, page * 40 - 1);
  const galleries = resource === "photos" ? (await db.from("galleries").select("id,title").order("title")).data || [] : [];
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-deep">{r.label}</h1>
        <Link href={`/admin/${resource}/nouveau`} className="btn">Ajouter</Link>
      </div>
      {sp.ok && <p role="status" className="mb-4 rounded-lg bg-soft p-3">✓ Opération effectuée.</p>}
      {sp.erreur && <p role="alert" className="mb-4 rounded-lg border-2 border-deep p-3">⚠ L&apos;opération a échoué.</p>}
      {resource === "photos" && <BulkUpload categories={PHOTO_CATEGORIES} galleries={galleries} />}
      <ul className="card divide-y">
        {!data?.length && <li className="p-5 text-muted">Aucun élément pour le moment.</li>}
        {data?.map((row) => (
          <li key={row.id}>
            <Link href={`/admin/${resource}/${row.id}`} className="flex items-center gap-3 p-3 hover:bg-soft">
              {resource === "photos" && <img src={row.url} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />}
              <span className="min-w-0 flex-1 truncate font-medium">{row[r.title] || "(sans légende)"}</span>
              <span className="shrink-0 text-xs text-muted">{row.status === "draft" || row.is_published === false ? "Non publié" : "Modifier"}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-3">
        {page > 1 && <Link className="chip" href={`?page=${page - 1}`}>← Précédent</Link>}
        {(count || 0) > page * 40 && <Link className="chip" href={`?page=${page + 1}`}>Suivant →</Link>}
      </div>
    </>
  );
}
