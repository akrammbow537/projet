import Link from "next/link";
import AdminNav from "@/components/AdminNav";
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
      <aside className="min-w-0 bg-deep p-4 text-white">
        <p className="font-title font-bold">Administration</p>
        <p className="truncate text-xs text-soft">{user.email} · {ROLE_LABELS[role]}</p>
        <AdminNav links={links}>
          <Link href="/?visite=1" prefetch={false} className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm hover:bg-white/15 lg:py-2">Voir le site ↗</Link>
          <form action={logout} className="shrink-0"><button className="cursor-pointer whitespace-nowrap rounded-lg px-3 py-2.5 text-sm hover:bg-white/15 lg:py-2">Se déconnecter</button></form>
        </AdminNav>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
