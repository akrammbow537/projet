import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { DEFAULTS, type Settings } from "./settings";
import { FALLBACK } from "./content";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = Boolean(URL_ && KEY);

// Client public SANS session : les pages publiques ne voient que le contenu publié (RLS).
export const publicDb = () =>
  createClient(URL_!, KEY!, {
    auth: { persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60 } }) },
  });

export const getSettings = cache(async (): Promise<Settings> => {
  if (!configured) return DEFAULTS;
  const { data, error } = await publicDb().from("site_settings").select("key,value");
  if (error) console.error("site_settings:", error.message);
  return { ...DEFAULTS, ...Object.fromEntries((data || []).map((r) => [r.key, r.value])) };
});

type Row = Record<string, any>;
type Opts = { eq?: Row; order?: [string, boolean?][]; limit?: number; select?: string };

export async function list(table: string, { eq = {}, order = [], limit, select = "*" }: Opts = {}): Promise<Row[]> {
  if (!configured) {
    const rows: Row[] = (FALLBACK as Record<string, Row[]>)[table] || [];
    return rows.filter((r) => Object.entries(eq).every(([k, v]) => r[k] === v)).slice(0, limit);
  }
  let q = publicDb().from(table).select(select).match(eq);
  for (const [col, asc = true] of order) q = q.order(col, { ascending: asc, nullsFirst: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) console.error(`${table}:`, error.message);
  return (data as unknown as Row[]) || [];
}

export const one = async (table: string, eq: Row, select = "*") => (await list(table, { eq, limit: 1, select }))[0] ?? null;

export const ARTICLE_SELECT = "*, category:categories(name,slug)";
export const PAGE_SIZE = 9;

export async function searchArticles(q: string, category: string, page: number) {
  if (!configured) return { rows: [] as Row[], count: 0 };
  let query = publicDb().from("articles")
    .select(category ? "*, category:categories!inner(name,slug)" : ARTICLE_SELECT, { count: "exact" })
    .order("published_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (category) query = query.eq("category.slug", category);
  // Caractères ayant un sens dans les filtres PostgREST : retirés de la saisie
  const term = q.replace(/[,()*%\\:"]/g, " ").trim().slice(0, 80);
  if (term) query = query.or(`title.ilike.*${term}*,excerpt.ilike.*${term}*,content.ilike.*${term}*`);
  const { data, count, error } = await query;
  if (error) console.error("articles:", error.message);
  return { rows: (data as unknown as Row[]) || [], count: count || 0 };
}
