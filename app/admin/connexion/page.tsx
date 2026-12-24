import Link from "next/link";
import { ActionForm } from "@/components/admin";
import { configured } from "@/lib/data";
import { login, logout } from "../actions";

export const metadata = { title: "Connexion", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center bg-soft p-4">
      <div className="card w-full max-w-sm p-7">
        <h1 className="mb-5 text-2xl font-bold text-deep">Administration</h1>
        {!configured ? (
          <p className="text-sm">L&apos;administration n&apos;est pas encore activée : renseignez les variables Supabase décrites dans le fichier README.</p>
        ) : erreur === "acces" ? (
          <form action={logout} className="space-y-4"><p>Ce compte n&apos;a pas accès à l&apos;administration.</p><button className="btn">Changer de compte</button></form>
        ) : (
          <ActionForm action={login} submit="Se connecter">
            <label className="block"><span className="label">E-mail</span><input name="email" type="email" required autoComplete="username" className="input" /></label>
            <label className="block"><span className="label">Mot de passe</span><input name="password" type="password" required autoComplete="current-password" className="input" /></label>
          </ActionForm>
        )}
        <Link href="/" className="mt-5 block text-sm text-primary">← Retour au site</Link>
      </div>
    </div>
  );
}
