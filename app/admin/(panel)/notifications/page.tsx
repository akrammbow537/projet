import { ActionForm, ConfirmButton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { deleteNotification, sendNotification } from "../../actions";

export default async function Page() {
  const { db } = await requireStaff(["admin", "editor"]);
  const [{ data }, { count }] = await Promise.all([
    db.from("notifications").select("*").order("created_at", { ascending: false }).limit(30),
    db.from("push_subscriptions").select("endpoint", { count: "exact", head: true }),
  ]);
  return (
    <>
      <h1 className="text-2xl font-bold text-deep">Notifications</h1>
      <p className="mt-1 text-sm text-muted">{count || 0} appareil(s) avec les notifications activées. Tous les membres voient aussi le message dans leur espace.</p>
      <div className="card my-6 max-w-lg p-5">
        <ActionForm action={sendNotification} submit="Envoyer aux membres">
          <label className="block"><span className="label">Titre</span><input name="title" required minLength={2} maxLength={80} className="input" /></label>
          <label className="block"><span className="label">Message</span><textarea name="body" required minLength={2} maxLength={500} rows={4} className="input" /></label>
        </ActionForm>
      </div>
      <ul className="card divide-y">
        {!data?.length && <li className="p-5 text-muted">Aucune notification envoyée.</li>}
        {data?.map((n) => (
          <li key={n.id} className="flex items-start justify-between gap-3 p-3">
            <div className="min-w-0"><p className="font-medium">{n.title}</p><p className="text-sm">{n.body}</p><p className="text-xs text-muted">{formatDate(n.created_at)}</p></div>
            <form action={deleteNotification.bind(null, n.id)}><ConfirmButton label="Retirer" message="Retirer ce message de l'espace membres ?" /></form>
          </li>
        ))}
      </ul>
    </>
  );
}
