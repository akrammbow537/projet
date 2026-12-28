import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin";
import AuthScreen from "@/components/AuthScreen";
import { getSettings } from "@/lib/data";
import { PENDING_COOKIE } from "@/lib/members";
import { memberVerify } from "../actions";

export const dynamic = "force-dynamic";
export const maxDuration = 200;
export const metadata = { title: "Identifiant", robots: { index: false } };

export default async function Page() {
  const email = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!email) redirect("/membres");
  const s = await getSettings();
  return (
    <AuthScreen logo={s["site.logo"]} title="Votre identifiant" subtitle={`Nous l'avons envoyé à ${email}.`}>
      <div className="card p-5 sm:p-7">
        <ActionForm action={memberVerify} submit="Valider" className="space-y-4 [&>button]:w-full [&>button]:py-3.5">
          <label className="block"><span className="label">Identifiant</span><input name="code" required maxLength={14} autoComplete="off" autoCapitalize="characters" className="input uppercase" /></label>
          <label className="block"><span className="label">Code de confirmation</span><input name="otp" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" className="input tracking-[.35em]" /></label>
        </ActionForm>
        <p className="mt-4 text-center text-xs text-muted">Rien reçu ? Regardez dans les courriers indésirables, ou <Link href="/membres" className="font-semibold text-primary underline">recommencez</Link>.</p>
      </div>
    </AuthScreen>
  );
}
