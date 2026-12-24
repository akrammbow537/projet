import { ConfirmButton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { messageAction } from "../../actions";

export default async function Page() {
  const { db } = await requireStaff(["admin"]);
  const { data } = await db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-deep">Messages reçus</h1>
      {!data?.length && <p className="empty">Aucun message.</p>}
      <ul className="space-y-4">
        {data?.map((m) => (
          <li key={m.id} className={`card p-5 ${m.is_read ? "" : "border-l-4 border-l-primary"}`}>
            <p className="font-semibold text-deep">{m.subject}</p>
            <p className="text-sm text-muted">{m.name} · <a className="underline" href={`mailto:${m.email}`}>{m.email}</a> {m.phone} · {formatDate(m.created_at)}</p>
            <p className="mt-3 whitespace-pre-line break-words">{m.message}</p>
            <div className="mt-4 flex gap-2">
              {!m.is_read && <form action={messageAction.bind(null, m.id, "read")}><button className="btn">Marquer comme lu</button></form>}
              <form action={messageAction.bind(null, m.id, "delete")}><ConfirmButton label="Supprimer" message="Supprimer ce message ?" /></form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
