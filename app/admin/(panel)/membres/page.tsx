import { ConfirmButton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { memberAction } from "../../actions";

export default async function Page() {
  const { db } = await requireStaff(["admin"]);
  const { data } = await db.from("members").select("id,code,first_name,last_name,active,failed,last_login,email,verified").order("code").limit(1000);
  return (
    <>
      <h1 className="text-2xl font-bold text-deep">Membres</h1>
      <p className="my-4 text-sm">Les membres créent eux-mêmes leur compte avec leur prénom, nom et e-mail. Désactivez ou supprimez ici les comptes que vous ne reconnaissez pas.</p>
      <p className="mb-2 text-sm text-muted">{data?.length || 0} membre(s)</p>
      <ul className="card divide-y">
        {!data?.length && <li className="p-5 text-muted">Aucun membre pour le moment.</li>}
        {data?.map((m) => (
          <li key={m.id} className="p-3">
            <p className="font-medium"><span className="font-mono text-primary">{m.code}</span> · {m.first_name} {m.last_name}</p>
            <p className="text-xs text-muted">{m.email} · {!m.active ? "Désactivé" : !m.verified ? "E-mail non confirmé" : m.last_login ? `Dernière connexion : ${formatDate(m.last_login)}` : "Jamais connecté"}</p>
            <div className="mt-2 flex flex-wrap items-start gap-2">
              <form action={memberAction.bind(null, m.id, m.active ? "off" : "on")}><button className="btn btn-line">{m.active ? "Désactiver" : "Réactiver"}</button></form>
              <form action={memberAction.bind(null, m.id, "delete")}><ConfirmButton label="Supprimer" message={`Supprimer ${m.first_name} ${m.last_name} ?`} /></form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
