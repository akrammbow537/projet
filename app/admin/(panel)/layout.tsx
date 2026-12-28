import Link from "next/link";
import { ROLE_LABELS, requireStaff } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import { logout } from "../actions";

export const metadata = { title: "Administration", robots: { index: false } };

// Administration : jamais mise en cache.
export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireStaff();
  const links: [string, string][] = [
    ["", "Tableau de bord"],
    ...Object.entries(RESOURCES).filter(([, r]) => r.roles.includes(role)).map(([k, r]) => [k, r.label] as [string, string]),
    ...(role !== "events" ? [["parametres", "Textes et réglages"] as [string, string]] : []),
    ...(role !== "events" ? [["notifications", "Notifications"] as [string, string]] : []),
    ...(role === "admin" ? [["membres", "Membres"], ["visiteurs", "Visiteurs"], ["messages", "Messages"], ["utilisateurs", "Utilisateurs"], ["journal", "Journal"]] as [string, string][] : []),
  ];
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-deep p-4 text-white">
        <p className="font-title font-bold">Administration</p>
        <p className="truncate text-xs text-soft">{user.email} · {ROLE_LABELS[role]}</p>
        <nav className="mt-4 flex flex-wrap gap-1 lg:flex-col">
          {links.map(([k, l]) => <Link key={k} href={`/admin${k && "/" + k}`} prefetch={false} className="rounded-lg px-3 py-2 text-sm hover:bg-white/15">{l}</Link>)}
          <Link href="/" className="rounded-lg px-3 py-2 text-sm hover:bg-white/15">Voir le site ↗</Link>
          <form action={logout}><button className="cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-white/15">Se déconnecter</button></form>
        </nav>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
