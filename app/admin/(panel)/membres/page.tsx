import { ActionForm, ConfirmButton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { addMember, memberAction, newPin } from "../../actions";

export default async function Page() {
  const { db } = await requireStaff(["admin"]);
  const { data } = await db.from("members").select("id,code,first_name,last_name,active,failed,last_login").order("code").limit(1000);
  return (
    <>
      <h1 className="text-2xl font-bold text-deep">Membres</h1>
      <div className="card my-6 max-w-lg p-5">
        <h2 className="mb-3 font-semibold text-deep">Ajouter un membre</h2>
        <ActionForm action={addMember} submit="Créer l'identifiant">
          <label className="block"><span className="label">Prénom</span><input name="first" required maxLength={60} className="input" /></label>
          <label className="block"><span className="label">Nom</span><input name="last" required maxLength={60} className="input" /></label>
        </ActionForm>
      </div>
      <p className="mb-2 text-sm text-muted">{data?.length || 0} membre(s)</p>
      <ul className="card divide-y">
        {!data?.length && <li className="p-5 text-muted">Aucun membre pour le moment.</li>}
        {data?.map((m) => (
          <li key={m.id} className="p-3">
            <p className="font-medium"><span className="font-mono text-primary">{m.code}</span> · {m.first_name} {m.last_name}</p>
            <p className="text-xs text-muted">{!m.active ? "Désactivé" : m.failed >= 15 ? "Bloqué : créez un nouveau code" : m.last_login ? `Dernière connexion : ${formatDate(m.last_login)}` : "Jamais connecté"}</p>
            <div className="mt-2 flex flex-wrap items-start gap-2">
              <ActionForm action={newPin.bind(null, m.id)} submit="Nouveau code" className="space-y-2"><></></ActionForm>
              <form action={memberAction.bind(null, m.id, m.active ? "off" : "on")}><button className="btn btn-line">{m.active ? "Désactiver" : "Réactiver"}</button></form>
              <form action={memberAction.bind(null, m.id, "delete")}><ConfirmButton label="Supprimer" message={`Supprimer ${m.first_name} ${m.last_name} ?`} /></form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
