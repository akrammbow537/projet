// Vérifie schema.sql, seed.sql et les règles de sécurité sur un PostgreSQL embarqué (npm run test:db).
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite();
const sql = (f) => readFileSync(new URL(`../supabase/${f}`, import.meta.url), "utf8");
await db.exec(`
  create role anon; create role authenticated; create schema auth;
  create table auth.users(id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
`);
await db.exec(sql("schema.sql"));
await db.exec(sql("seed.sql"));

const ids = {};
for (const r of ["admin", "editor", "events", "nobody"]) {
  ids[r] = (await db.query("insert into auth.users(email) values ($1) returning id", [`${r}@test.sn`])).rows[0].id;
  if (r !== "nobody") await db.query("insert into administrators(user_id, role) values ($1, $2)", [ids[r], r]);
}
async function as(who, query) {
  await db.exec(`set test.uid = '${who ? ids[who] : ""}'; set role ${who ? "authenticated" : "anon"};`);
  try { return await db.query(query); } finally { await db.exec("reset role; set test.uid = '';"); }
}
const denied = (who, q) => assert.rejects(as(who, q), /row-level security|permission denied|forbidden/);
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log("  ok", name); };

await as("editor", "insert into articles(title, slug, status) values ('Brouillon','brouillon','draft'), ('Publié','publie','published')");
await as("editor", "insert into articles(title, slug, status, published_at) values ('Futur','futur','published', now() + interval '1 day')");
await test("un visiteur ne voit que les articles publiés et échus", async () =>
  assert.deepEqual((await as(null, "select slug from articles")).rows.map((r) => r.slug), ["publie"]));
await test("un visiteur ne peut rien écrire", () => denied(null, "insert into articles(title, slug) values ('x','x')"));
await test("un compte sans rôle ne peut rien écrire", () => denied("nobody", "insert into events(title, slug) values ('x','x')"));
await test("le gestionnaire des événements gère les événements, pas les articles", async () => {
  await as("events", "insert into events(title, slug) values ('E','e')");
  await denied("events", "insert into articles(title, slug) values ('y','y')");
});
await test("l'éditeur modifie les textes mais pas les réglages « site.* »", async () => {
  await as("editor", "insert into site_settings values ('daara.vision','v')");
  await denied("editor", "insert into site_settings values ('site.wave','https://exemple.sn')");
  await as("admin", "insert into site_settings values ('site.phone','1')");
});
await test("contact : envoi anonyme, lecture réservée, limite anti-spam", async () => {
  const send = "insert into contact_messages(name,email,subject,message) values ('Test','a@b.sn','Sujet','Message de test assez long')";
  for (let i = 0; i < 3; i++) await as(null, send);
  await assert.rejects(as(null, send), /rate_limit/);
  assert.equal((await as(null, "select * from contact_messages")).rows.length, 0);
  assert.equal((await as("editor", "select * from contact_messages")).rows.length, 0);
  assert.equal((await as("admin", "select * from contact_messages")).rows.length, 3);
});
await test("données privées invisibles au public, rôles protégés", async () => {
  for (const t of ["profiles", "administrators", "audit_log"]) assert.equal((await as(null, `select * from ${t}`)).rows.length, 0);
  await denied("editor", "select set_member_role('nobody@test.sn','admin')");
  await denied("editor", `insert into administrators values ('${ids.nobody}','admin')`);
  await as("admin", "select set_member_role('nobody@test.sn','editor')");
});
await test("les actions sensibles sont journalisées", async () =>
  assert.ok((await as("admin", "select * from audit_log")).rows.length > 3));
console.log(`\n${n} tests réussis`);
