import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/utils";

export default async function Page({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { db, role } = await requireStaff();
  const { erreur } = await searchParams;
  const count = async (t: string) => (await db.from(t).select("id", { count: "exact", head: true })).count ?? 0;
  const [articles, events, media, videos] = await Promise.all(["articles", "events", "media", "video_contents"].map(count));
  const { data: latest } = await db.from("articles").select("id,title,status,published_at").order("updated_at", { ascending: false }).limit(5);
  const { data: log } = role === "admin" ? await db.from("audit_log").select("*").order("id", { ascending: false }).limit(8) : { data: null };
  const members = role === "admin" ? await db.from("members").select("id,code,first_name,last_name,last_seen", { count: "exact" }).order("last_seen", { ascending: false, nullsFirst: false }).limit(20) : null;
  const today = new Date().toISOString().slice(0, 10);
  const seenToday = role === "admin" ? (await db.from("members").select("id", { count: "exact", head: true }).gte("last_seen", today)).count ?? 0 : 0;
  const shortcuts = [...(role !== "events" ? [["articles/nouveau", "Nouvel article"], ["videos/nouveau", "Ajouter une vidéo"]] : []), ["evenements/nouveau", "Nouvel événement"], ["photos", "Importer des photos"]];
  return (
    <>
      <h1 className="text-2xl font-bold text-deep">Tableau de bord</h1>
      {erreur && <p role="alert" className="mt-3 rounded-lg border-2 border-deep p-3">Votre rôle ne permet pas d&apos;accéder à cette rubrique.</p>}
      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[["Articles", articles], ["Événements", events], ["Photos", media], ["Vidéos", videos]].map(([l, n]) => (
          <div key={l} className="card p-5"><dt className="text-sm text-muted">{l}</dt><dd className="font-title text-3xl font-bold text-primary">{n}</dd></div>
        ))}
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">{shortcuts.map(([h, l]) => <Link key={h} href={`/admin/${h}`} className="btn">{l}</Link>)}</div>
      {members && (
        <section className="mt-8">
          <h2 className="mb-1 font-semibold text-deep">Qui s&apos;est connecté</h2>
          <p className="mb-3 text-sm text-muted">{members.count || 0} membre(s) inscrit(s) · {seenToday} connecté(s) aujourd&apos;hui · <Link href="/admin/membres" className="font-semibold text-primary underline">Voir tous les membres</Link></p>
          <ul className="card divide-y">
            {!members.data?.length && <li className="p-3 text-sm text-muted">Aucun membre inscrit pour le moment.</li>}
            {members.data?.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-3 p-3 text-sm">
                <span><span className="font-mono text-primary">{m.code}</span> · {m.first_name} {m.last_name}</span>
                <span className="text-muted">{m.last_seen ? formatDateTime(m.last_seen) : "Pas encore entré"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {role !== "events" && (
        <section className="mt-8">
          <h2 className="mb-2 font-semibold text-deep">Dernières publications</h2>
          <ul className="card divide-y">
            {latest?.length ? latest.map((a) => <li key={a.id} className="flex justify-between gap-3 p-3 text-sm"><Link href={`/admin/articles/${a.id}`} className="hover:underline">{a.title}</Link><span className="shrink-0 text-muted">{a.status === "draft" ? "Brouillon" : formatDate(a.published_at)}</span></li>) : <li className="p-3 text-sm text-muted">Aucun article.</li>}
          </ul>
        </section>
      )}
      {log && (
        <section className="mt-8">
          <h2 className="mb-2 font-semibold text-deep">Activités récentes</h2>
          <ul className="card divide-y">{log.map((l) => <li key={l.id} className="p-3 text-sm">{l.user_email} · {l.action} · {l.table_name} · {l.record_id}</li>)}</ul>
        </section>
      )}
    </>
  );
}
