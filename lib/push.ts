import "server-only";
import { sendNotification } from "web-push";
import type { serverDb } from "./auth";
import { SITE_URL } from "./utils";

// La clé privée VAPID reste sur le serveur.
export async function push(db: Awaited<ReturnType<typeof serverDb>>, payload: { title: string; body: string; url: string }) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_KEY, privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return { sent: 0, failed: 0 };
  const { data } = await db.from("push_subscriptions").select("endpoint,p256dh,auth").limit(1000);
  const vapidDetails = { subject: SITE_URL.startsWith("https://") ? SITE_URL : "https://daara-khitmatoul-khadim.vercel.app", publicKey, privateKey };
  let sent = 0, failed = 0;
  await Promise.all((data || []).map(async (s) => {
    try {
      await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { vapidDetails, TTL: 86400, timeout: 8000 });
      sent++;
    } catch (e) {
      failed++;
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
    }
  }));
  return { sent, failed };
}
