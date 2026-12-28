// Vérifie schema.sql, seed.sql et les règles de sécurité sur un PostgreSQL embarqué (npm run test:db).
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite({ extensions: { pgcrypto } });
const sql = (f) => readFileSync(new URL(`../supabase/${f}`, import.meta.url), "utf8");
await db.exec(`
  create role anon; create role authenticated; create schema auth;
  create schema extensions; create extension pgcrypto schema extensions; grant usage on schema extensions to anon, authenticated;
  create table auth.users(id uuid primary key default gen_random_uuid(), email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal', nullif(current_setting('test.aal', true), '')) $$;
  grant usage on schema auth to anon, authenticated;
`);
await db.exec(sql("schema.sql"));
await db.exec(sql("seed.sql"));
await db.exec(sql("members.sql"));
await db.exec(sql("welcome.sql"));
await db.exec(sql("accounts.sql"));
await db.exec(sql("activity.sql"));
await db.exec("insert into server_keys values (encode(extensions.digest('cle', 'sha256'), 'hex'))");

const ids = {};
for (const r of ["admin", "editor", "events", "nobody"]) {
  ids[r] = (await db.query("insert into auth.users(email) values ($1) returning id", [`${r}@test.sn`])).rows[0].id;
  if (r !== "nobody") await db.query("insert into administrators(user_id, role) values ($1, $2)", [ids[r], r]);
}
async function as(who, query, aal = "aal2") {
  await db.exec(`set test.aal = '${who ? aal : ""}'; set test.uid = '${who ? ids[who] : ""}'; set role ${who ? "authenticated" : "anon"};`);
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
await test("sans le code à 6 chiffres, aucun droit d'écriture ni de lecture privée", async () => {
  await assert.rejects(as("admin", "insert into banners(title) values ('x')", "aal1"), /row-level security/);
  assert.equal((await as("admin", "select * from contact_messages", "aal1")).rows.length, 0);
});
await test("bannières : seules les bannières publiées et dans leurs dates sont visibles", async () => {
  await as("editor", "insert into banners(title, is_published, starts_on, ends_on) values ('ok',true,null,null), ('cachée',false,null,null), ('finie',true,null,current_date-1), ('future',true,current_date+1,null)");
  assert.deepEqual((await as(null, "select title from banners")).rows.map((r) => r.title), ["ok"]);
  await assert.rejects(as("editor", "insert into banners(title, link_url) values ('x','javascript:alert(1)')"), /check constraint/);
  await denied(null, "insert into banners(title) values ('pirate')");
});
await test("visites : comptage anonyme, lecture réservée à l'administrateur", async () => {
  await as(null, "select track_view('/', true)"); await as(null, "select track_view('/', false)");
  await as(null, "select track_view('/admin', true)"); await as(null, "select track_view('<script>', true)");
  assert.equal((await as(null, "select * from page_views")).rows.length, 0);
  await denied(null, "select visit_stats()");
  await denied("editor", "select visit_stats()");
  await denied(null, "insert into page_views values (current_date,'/x',999,999)");
  const s = (await as("admin", "select visit_stats() s")).rows[0].s;
  assert.deepEqual([s.days[0].views, s.days[0].visitors, s.pages.length], [2, 1, 1]);
});
const one = async (q) => (await as(null, `select ${q} v`)).rows[0].v;
const register = (email, first = "Aïssatou", verify = true, pass = "motdepasse1", key = "cle") => one(`member_register('${key}','${first}','Ndiaye','${email}','${pass}',${verify})`);
const login = (email, pass = "motdepasse1") => one(`member_login('${email}','${pass}')`);
await test("comptes : sans la clé du serveur, aucun code de confirmation", async () => {
  await assert.rejects(register("x@test.sn", "X", true, "motdepasse1", "faux"), /forbidden/);
  await denied(null, "select * from server_keys");
  await denied(null, "select open_session(gen_random_uuid())");
});
await test("comptes : M0001, code par e-mail, puis connexion", async () => {
  const r = await register("a@test.sn");
  assert.equal(r.code, "M0001"); assert.match(r.otp, /^\d{6}$/);
  assert.equal(await login("a@test.sn"), null, "pas avant confirmation");
  assert.equal((await register("a@test.sn")).error, "wait");
  const verify = (code, otp) => one(`member_verify('cle','a@test.sn','${code}','${otp}')`);
  assert.equal(await verify("M0002", r.otp), null);
  assert.equal(await verify("M0001", r.otp === "000000" ? "111111" : "000000"), null);
  const token = await verify("m0001", r.otp);
  assert.match(token, /^[0-9a-f]{64}$/);
  assert.equal(await verify("M0001", r.otp), null, "code à usage unique");
  assert.equal((await one(`member_home('${token}')`)).code, "M0001");
  assert.match(await login("A@test.sn "), /^[0-9a-f]{64}$/);
  for (let i = 0; i < 5; i++) assert.equal(await login("a@test.sn", "mauvaismdp"), null);
  assert.equal(await login("a@test.sn"), null, "bloqué après 5 échecs");
});
await test("comptes : mot de passe oublié, l'ancien reste valable jusqu'à la confirmation", async () => {
  await db.query("update members set otp_sent_at = now() - interval '2 minutes', locked_until = null");
  const r = await register("a@test.sn", "Autre", true, "nouveaumdp1");
  assert.equal(r.code, "M0001"); assert.equal(r.first_name, "Aïssatou");
  assert.ok(await login("a@test.sn"));
  assert.ok(await one(`member_verify('cle','a@test.sn','M0001','${r.otp}')`));
  assert.equal(await login("a@test.sn"), null); assert.ok(await login("a@test.sn", "nouveaumdp1"));
});
await test("comptes sans envoi d'e-mail : activés tout de suite, adresse non réutilisable", async () => {
  const r = await register("b@test.sn", "Modou", false);
  assert.equal(r.code, "M0002"); assert.ok(r.token);
  assert.equal((await register("b@test.sn", "Pirate", false, "piratage12")).error, "exists");
});
await test("membres et notifications : rien n'est lisible par le public", async () => {
  for (const t of ["members", "member_sessions", "push_subscriptions", "notifications"]) await denied(null, `select * from ${t}`);
  await denied("admin", "select pin_hash from members");
  await denied("admin", "select otp_hash from members");
  await denied(null, "select session_member('x')");
  await denied(null, "insert into notifications(title, body) values ('xx','yy')");
});
await test("abonnements : seules les vraies adresses de notification sont acceptées", async () => {
  const token = await login("b@test.sn");
  await assert.rejects(one(`member_subscribe('${token}','https://pirate.example/x','k','a')`), /check constraint/);
  await one(`member_subscribe('${token}','https://fcm.googleapis.com/fcm/send/abc','k','a')`);
  assert.equal((await as("admin", "select * from push_subscriptions")).rows.length, 1);
  await as("admin", "update members set active = false where email = 'b@test.sn'");
  assert.equal(await one(`member_home('${token}')`), null);
});
await test("bienvenue : 2 minutes après la première connexion, une seule fois", async () => {
  const { token: t } = await register("c@test.sn", "Fatou", false);
  const home = () => one(`member_home('${t}')`), claim = () => one(`member_claim_welcome('${t}')`);
  let h = await home();
  assert.ok(h.welcome_in > 100 && h.welcome_in <= 120);
  assert.ok(!h.notifications.some((x) => x.id === "bienvenue"), "pas avant 2 minutes");
  await one(`member_subscribe('${t}','https://fcm.googleapis.com/fcm/send/m','k','a')`);
  assert.equal(await claim(), null);
  await db.query("update members set welcome_at = now() - interval '1 second' where email = 'c@test.sn'");
  h = await home();
  assert.match(h.notifications.find((x) => x.id === "bienvenue").body, /^DALAL AK DIAM MBOKK MII/);
  assert.equal((await claim()).subs.length, 1);
  assert.equal(await claim(), null, "jamais deux fois");
});
await test("tableau de bord : dernière visite visible par l'administrateur seul", async () => {
  const t = await login("a@test.sn", "nouveaumdp1");
  await one(`member_seen('${t}')`);
  assert.ok((await as("admin", "select last_seen from members where email = 'a@test.sn'")).rows[0].last_seen);
  await denied(null, "select last_seen from members");
  assert.equal((await as("editor", "select last_seen from members")).rows.length, 0);
});
console.log(`\n${n} tests réussis`);
