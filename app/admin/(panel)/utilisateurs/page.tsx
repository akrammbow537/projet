import { ActionForm } from "@/components/admin";
import { ROLE_LABELS, requireStaff, type Role } from "@/lib/auth";
import { setRole } from "../../actions";

export default async function Page() {
  const { db } = await requireStaff(["admin"]);
  const { data } = await db.from("administrators").select("role, profile:profiles(email)");
  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-2xl font-bold text-deep">Utilisateurs</h1>
      <ul className="card mb-8 divide-y">{data?.map((m: any) => <li key={m.profile?.email} className="flex flex-wrap justify-between gap-2 p-3 text-sm"><span>{m.profile?.email}</span><strong className="text-primary">{ROLE_LABELS[m.role as Role]}</strong></li>)}</ul>
      <p className="mb-4 text-sm text-muted">Créez d&apos;abord le compte dans Supabase (Authentication, puis Add user), puis attribuez-lui un rôle ici.</p>
      <ActionForm action={setRole} submit="Appliquer">
        <label className="block"><span className="label">E-mail du compte</span><input name="email" type="email" required className="input" /></label>
        <label className="block"><span className="label">Rôle</span>
          <select name="role" className="input">{Object.entries(ROLE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}<option value="none">Retirer l&apos;accès</option></select>
        </label>
      </ActionForm>
    </div>
  );
}
