import { redirect } from "next/navigation";
import MemberTools from "@/components/MemberTools";
import { Empty, Section } from "@/components/ui";
import { configured } from "@/lib/data";
import { memberDb, memberToken, type MemberHome } from "@/lib/members";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon espace", robots: { index: false } };

export default async function Page() {
  const token = await memberToken();
  if (!configured || !token) redirect("/membres");
  const { data } = await memberDb().rpc("member_home", { p_token: token });
  const me = data as MemberHome | null;
  if (!me) redirect("/membres");
  return (
    <Section title={`Bienvenue ${me.first_name} ${me.last_name}`}>
      <div className="mx-auto max-w-2xl space-y-6">
        <p className="text-center text-sm text-muted">Membre {me.code}</p>
        <MemberTools />
        <h2 className="text-xl font-bold text-deep">Notifications</h2>
        {!me.notifications.length && <Empty>Aucune notification pour le moment.</Empty>}
        <ul className="space-y-3">
          {me.notifications.map((n) => (
            <li key={n.id} className="card p-4">
              <p className="font-semibold text-deep">{n.title}</p>
              <p className="mt-1 whitespace-pre-line text-sm">{n.body}</p>
              <p className="mt-2 text-xs text-muted">{formatDate(n.created_at)}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
