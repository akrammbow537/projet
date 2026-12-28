import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin";
import { Section } from "@/components/ui";
import { configured } from "@/lib/data";
import { memberDb, memberToken } from "@/lib/members";
import { memberLogin } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Espace membres", robots: { index: false } };

export default async function Page() {
  const token = await memberToken();
  if (configured && token) {
    const { data } = await memberDb().rpc("member_home", { p_token: token });
    if (data) redirect("/membres/espace");
  }
  return (
    <Section title="Espace membres">
      <div className="card mx-auto max-w-sm p-7">
        <p className="mb-5 text-sm text-muted">Votre identifiant et votre code secret vous sont remis par le Daara.</p>
        <ActionForm action={memberLogin} submit="Se connecter">
          <label className="block"><span className="label">Prénom</span><input name="first" required maxLength={60} autoComplete="given-name" className="input" /></label>
          <label className="block"><span className="label">Nom</span><input name="last" required maxLength={60} autoComplete="family-name" className="input" /></label>
          <label className="block"><span className="label">Identifiant</span><input name="code" required maxLength={10} placeholder="M0001" autoCapitalize="characters" autoComplete="username" className="input uppercase" /></label>
          <label className="block"><span className="label">Code secret (6 chiffres)</span><input name="pin" type="password" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="current-password" className="input" /></label>
        </ActionForm>
      </div>
    </Section>
  );
}
