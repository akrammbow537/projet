import { redirect } from "next/navigation";
import TwoFactor from "@/components/TwoFactor";
import { serverDb } from "@/lib/auth";
import { configured } from "@/lib/data";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vérification", robots: { index: false } };

export default async function Page() {
  if (!configured) redirect("/admin/connexion");
  const { data: { user } } = await (await serverDb()).auth.getUser();
  if (!user) redirect("/admin/connexion");
  return (
    <div className="flex min-h-screen items-center justify-center bg-soft p-4">
      <div className="card w-full max-w-sm p-7">
        <h1 className="mb-4 text-2xl font-bold text-deep">Double sécurité</h1>
        <TwoFactor />
        <form action={logout}><button className="mt-5 cursor-pointer text-sm text-primary">Se déconnecter</button></form>
      </div>
    </div>
  );
}
