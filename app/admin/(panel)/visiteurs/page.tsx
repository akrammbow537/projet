import { requireStaff } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

type Stats = { days: { day: string; views: number; visitors: number }[]; pages: { path: string; views: number }[] };

export default async function Page() {
  const { db } = await requireStaff(["admin"]);
  const { data, error } = await db.rpc("visit_stats");
  const { days, pages } = (data as Stats) || { days: [], pages: [] };
  const since = (n: number) => new Date(Date.now() - (n - 1) * 86_400_000).toISOString().slice(0, 10);
  const total = (n: number, k: "views" | "visitors") => days.filter((d) => d.day >= since(n)).reduce((t, d) => t + d[k], 0);
  const max = Math.max(1, ...days.map((d) => d.views));
  return (
    <>
      <h1 className="text-2xl font-bold text-deep">Visiteurs</h1>
      <p className="mt-1 text-sm text-muted">Comptage anonyme : des nombres, jamais l&apos;identité des personnes. Un visiteur = un appareil par jour.</p>
      {error && <p role="alert" className="mt-4 rounded-lg border-2 border-deep p-3">⚠ Statistiques indisponibles.</p>}
      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        {[["Aujourd'hui", 1], ["7 derniers jours", 7], ["30 derniers jours", 30]].map(([l, n]) => (
          <div key={l} className="card p-5"><dt className="text-sm text-muted">{l}</dt><dd className="font-title text-3xl font-bold text-primary">{total(n as number, "visitors")} <span className="text-base font-normal text-muted">visiteurs</span></dd><dd className="text-sm">{total(n as number, "views")} pages vues</dd></div>
        ))}
      </dl>
      <h2 className="mb-2 mt-8 font-semibold text-deep">Jour par jour</h2>
      <ul className="card divide-y">
        {!days.length && <li className="p-4 text-sm text-muted">Aucune visite enregistrée.</li>}
        {days.map((d) => (
          <li key={d.day} className="p-3 text-sm">
            <div className="flex justify-between gap-3"><span>{formatDate(d.day)}</span><span>{d.visitors} visiteurs · {d.views} pages</span></div>
            <div className="mt-1 h-2 rounded bg-primary" style={{ width: `${Math.max(2, (d.views / max) * 100)}%` }} />
          </li>
        ))}
      </ul>
      <h2 className="mb-2 mt-8 font-semibold text-deep">Pages les plus vues (30 jours)</h2>
      <ul className="card divide-y">{pages.map((p) => <li key={p.path} className="flex justify-between gap-3 p-3 text-sm"><span className="min-w-0 truncate">{p.path === "/" ? "Accueil" : p.path}</span><span>{p.views}</span></li>)}</ul>
    </>
  );
}
