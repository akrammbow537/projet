import { redirect } from "next/navigation";
import { Bell, CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import MemberTools from "@/components/MemberTools";
import QuickLinks, { type Quick } from "@/components/QuickLinks";
import RefreshIn from "@/components/RefreshIn";
import { Empty } from "@/components/ui";
import { configured, getSettings, list } from "@/lib/data";
import { memberDb, memberToken, type MemberHome } from "@/lib/members";
import { formatDate, safeUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const maxDuration = 200;
export const metadata = { title: "Mon espace", robots: { index: false } };

export default async function Page() {
  const token = await memberToken();
  if (!configured || !token) redirect("/membres");
  const { data } = await memberDb().rpc("member_home", { p_token: token });
  const me = data as MemberHome | null;
  if (!me) redirect("/membres");
  await memberDb().rpc("member_seen", { p_token: token }); // visible dans le tableau de bord
  const s = await getSettings();
  const today = new Date().toISOString().slice(0, 10);
  const events = (await list("events", { order: [["event_date", true]] })).filter((e) => e.event_date >= today).slice(0, 3);
  const links: Quick[] = [
    { href: "/evenements", label: "Événements", hint: "Calendrier du Daara", icon: "events" },
    { href: "/actualites", label: "Actualités", hint: "Nouvelles et communiqués", icon: "news" },
    { href: "/videos", label: "Vidéos", hint: "AL KHITMAH TV", icon: "videos" },
    safeUrl(s["site.wave"]) ? { href: s["site.wave"], label: "Contribuer", hint: "Avec Wave", icon: "give" } : { href: "/galerie", label: "Photos", hint: "La galerie", icon: "photos" },
  ];
  return (
    <div className="bg-paper pb-12">
      <header className="bg-gradient-to-br from-deep to-primary text-white">
        <div className="wrap flex items-center gap-4 py-7">
          <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white font-title text-lg font-bold text-deep">{(me.first_name[0] + me.last_name[0]).toUpperCase()}</span>
          <div className="min-w-0">
            <p className="text-xs text-soft">Dalal ak diam</p>
            <h1 className="truncate text-xl font-bold sm:text-2xl">{me.first_name} {me.last_name}</h1>
            <p className="mt-1 inline-block rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-xs">Membre {me.code}</p>
          </div>
        </div>
      </header>
      <div className="wrap mt-5 grid gap-6 lg:grid-cols-[2fr_1fr] lg:items-start">
        <div className="space-y-6">
          <QuickLinks items={links} />
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-deep"><Bell size={18} aria-hidden="true" />Notifications</h2>
            {!me.notifications.length && <Empty>Aucun message pour le moment. Les nouvelles du Daara arriveront ici.</Empty>}
            <ul className="space-y-3">
              {me.notifications.map((n) => (
                <li key={n.id} className="card border-l-4 !border-l-primary p-4">
                  <p className="font-semibold text-deep">{n.title}</p>
                  <p className="mt-1 whitespace-pre-line text-sm">{n.body}</p>
                  <p className="mt-2 text-xs text-muted">{formatDate(n.created_at)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="space-y-6">
          <MemberTools />
          <section>
            <h2 className="mb-3 text-lg font-bold text-deep">Prochains rendez-vous</h2>
            {!events.length && <Empty>Les prochaines dates seront annoncées ici.</Empty>}
            <ul className="space-y-3">
              {events.map((e) => (
                <li key={e.id}>
                  <Link href={`/evenements/edition/${e.slug}`} className="card block p-4">
                    <p className="font-semibold text-deep">{e.title}</p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-primary"><CalendarDays size={14} />{formatDate(e.event_date)}{e.start_time ? ` à ${e.start_time.slice(0, 5)}` : ""}</p>
                    {e.location && <p className="mt-1 flex items-center gap-2 text-sm text-muted"><MapPin size={14} />{e.location}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      {me.welcome_in > 0 && <RefreshIn seconds={me.welcome_in} />}
    </div>
  );
}
