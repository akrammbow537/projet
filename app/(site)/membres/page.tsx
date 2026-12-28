import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForms from "@/components/AuthForms";
import AuthScreen from "@/components/AuthScreen";
import { configured, getSettings } from "@/lib/data";
import { memberDb, memberToken } from "@/lib/members";

export const dynamic = "force-dynamic";
export const maxDuration = 200; // laisse le temps d'envoyer le message de bienvenue
export const metadata = { title: "Connexion", robots: { index: false } };

export default async function Page() {
  const token = await memberToken();
  if (configured && token) {
    const { data } = await memberDb().rpc("member_home", { p_token: token });
    if (data) redirect("/membres/espace");
  }
  const s = await getSettings();
  return (
    <AuthScreen logo={s["site.logo"]} title="Dalal ak diam" subtitle="Connectez-vous pour entrer dans l'application.">
      <AuthForms />
      <Link href="/?visite=1" prefetch={false} className="mt-5 block py-2 text-center text-sm font-medium text-white underline underline-offset-4">Continuer sans compte</Link>
    </AuthScreen>
  );
}
