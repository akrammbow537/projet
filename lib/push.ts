import "server-only";
import { sendNotification } from "web-push";
import type { serverDb } from "./auth";
import { memberDb } from "./members";
import { SITE_URL } from "./utils";

type Sub = { endpoint: string; p256dh: string; auth: string };
type Payload = { title: string; body: string; url: string };

// La clé privée VAPID reste sur le serveur.
async function send(subs: Sub[], payload: Payload, gone?: (endpoint: string) => PromiseLike<unknown>) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_KEY, privateKey = process.env.VAPID_PRIVATE_KEY;
  let sent = 0, failed = 0;
  if (!publicKey || !privateKey) return { sent, failed };
  const vapidDetails = { subject: SITE_URL.startsWith("https://") ? SITE_URL : "https://daara-khitmatoul-khadim.vercel.app", publicKey, privateKey };
  await Promise.all(subs.map(async (s) => {
    try {
      await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { vapidDetails, TTL: 86400, timeout: 8000 });
      sent++;
    } catch (e) {
      failed++;
      const status = (e as { statusCode?: number }).statusCode;
      console.error("notification refusée", status || (e as Error).message);
      if (status === 404 || status === 410) await gone?.(s.endpoint);
    }
  }));
  return { sent, failed };
}

export async function push(db: Awaited<ReturnType<typeof serverDb>>, payload: Payload) {
  const { data } = await db.from("push_subscriptions").select("endpoint,p256dh,auth").limit(1000);
  return send(data || [], payload, (e) => db.from("push_subscriptions").delete().eq("endpoint", e));
}

/** Envoie le message de bienvenue s'il est dû ; la base garantit un seul envoi. */
export async function sendWelcome(token: string) {
  const { data } = await memberDb().rpc("member_claim_welcome", { p_token: token });
  const w = data as { body: string; subs: Sub[] } | null;
  if (!w) return;
  const { sent, failed } = await send(w.subs, { title: "Daara Khitmatoul Khadim", body: w.body, url: "/membres/espace" });
  console.log(`bienvenue : ${sent} envoyée(s), ${failed} échec(s)`);
}
