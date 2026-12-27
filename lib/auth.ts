import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { configured } from "./data";
import { hasAccess } from "./access";

export type Role = "admin" | "editor" | "events";
export const ROLE_LABELS: Record<Role, string> = { admin: "Administrateur principal", editor: "Éditeur", events: "Gestionnaire des événements" };

export async function serverDb() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => {
        try { all.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* composant serveur : le proxy rafraîchit la session */ }
      },
    },
  });
}

/** À appeler dans chaque page et action d'administration. */
export async function requireStaff(roles: Role[] = ["admin", "editor", "events"]) {
  if (!configured) redirect("/admin/connexion");
  const db = await serverDb();
  const { data: { user } } = await db.auth.getUser();
  if (!(await hasAccess()) || !user) redirect("/admin/connexion");
  const { data } = await db.from("administrators").select("role").eq("user_id", user.id).maybeSingle();
  if (!data) redirect("/admin/connexion?erreur=acces");
  const { data: level } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (level?.currentLevel !== "aal2") redirect("/admin/verification");
  const role = data.role as Role;
  if (!roles.includes(role)) redirect("/admin?erreur=droits");
  return { db, user, role };
}
