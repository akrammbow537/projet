import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const MEMBER_COOKIE = "daara_membre";
export const PENDING_COOKIE = "daara_inscription";
export const VISITOR_COOKIE = "daara_visiteur";

// Jamais de cache pour les données des membres.
export const memberDb = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });

export const memberToken = async () => (await cookies()).get(MEMBER_COOKIE)?.value || "";

export type MemberHome = { welcome_in: number; code: string; first_name: string; last_name: string; notifications: { id: string; title: string; body: string; created_at: string }[] };
