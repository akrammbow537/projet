/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin";
import PinInput from "@/components/PinInput";
import { configured, getSettings } from "@/lib/data";
import { memberDb, memberToken } from "@/lib/members";
import { memberLogin } from "./actions";

export const dynamic = "force-dynamic";
export const maxDuration = 200; // laisse le temps d'envoyer le message de bienvenue
export const metadata = { title: "Espace membres", robots: { index: false } };

export default async function Page() {
  const token = await memberToken();
  if (configured && token) {
    const { data } = await memberDb().rpc("member_home", { p_token: token });
    if (data) redirect("/membres/espace");
  }
  const s = await getSettings();
  return (
    <div className="bg-gradient-to-b from-soft to-white px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-sm">
        <div className="mb-6 text-center">
          <img src={s["site.logo"]} alt="" width={80} height={80} className="mx-auto h-20 w-20 rounded-full bg-white p-1 shadow-md" />
          <h1 className="mt-4 text-2xl font-bold text-deep">Espace membres</h1>
          <p className="mt-1 text-sm text-muted">Dalal ak diam. Connectez-vous pour suivre la vie du Daara.</p>
        </div>
        <div className="card p-6 sm:p-7">
          <ActionForm action={memberLogin} submit="Se connecter" className="space-y-4 [&>button]:w-full [&>button]:py-3.5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className="label">Prénom</span><input name="first" required maxLength={60} autoComplete="given-name" className="input" /></label>
              <label className="block"><span className="label">Nom</span><input name="last" required maxLength={60} autoComplete="family-name" className="input" /></label>
            </div>
            <label className="block"><span className="label">Identifiant</span><input name="code" required maxLength={10} placeholder="M0001" autoCapitalize="characters" autoComplete="username" className="input uppercase" /></label>
            <div><label htmlFor="pin" className="label">Code secret (6 chiffres)</label><PinInput /></div>
          </ActionForm>
        </div>
        <p className="mt-4 text-center text-xs text-muted">Pas encore d&apos;identifiant ou code oublié ? Contactez un responsable du Daara.</p>
      </div>
    </div>
  );
}
