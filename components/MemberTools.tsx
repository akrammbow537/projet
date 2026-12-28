"use client";
import { useEffect, useState } from "react";
import { memberLogout, savePush } from "@/app/(site)/membres/actions";

const KEY = process.env.NEXT_PUBLIC_VAPID_KEY || "";
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const b64 = (b: ArrayBuffer | null) => btoa(String.fromCharCode(...new Uint8Array(b!))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export default function MemberTools() {
  const [state, setState] = useState<"off" | "on" | "unsupported" | "busy">("busy");
  const [message, setMessage] = useState("");

  async function subscribe() {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(KEY) }));
    if (!(await savePush({ endpoint: sub.endpoint, p256dh: b64(sub.getKey("p256dh")), auth: b64(sub.getKey("auth")) }))) throw new Error("refus");
  }

  useEffect(() => {
    if (!KEY || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setState("unsupported"); return; }
    navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then(async (r) => {
      // déjà activées : on rattache cet appareil au membre connecté
      if (Notification.permission === "granted" && (await r.pushManager.getSubscription())) { await subscribe(); setState("on"); }
      else setState("off");
    }).catch(() => setState("off"));
  }, []);

  return (
    <div className="card space-y-3 p-5 text-center">
      {state === "on" && <p className="font-medium text-deep">✓ Notifications activées sur cet appareil.</p>}
      {(state === "off" || state === "busy") && (
        <button type="button" className="btn" disabled={state === "busy"} onClick={async () => {
          setState("busy"); setMessage("");
          try {
            if ((await Notification.requestPermission()) !== "granted") { setMessage("Autorisez les notifications dans les réglages du téléphone, puis réessayez."); setState("off"); return; }
            await subscribe(); setState("on");
          } catch { setMessage("Activation impossible sur cet appareil pour le moment."); setState("off"); }
        }}>Activer les notifications</button>
      )}
      {state === "unsupported" && <p className="text-sm">Pour recevoir les notifications sur iPhone, installez d&apos;abord l&apos;application (Partager, puis « Sur l&apos;écran d&apos;accueil »), puis ouvrez-la.</p>}
      {message && <p role="status" className="text-sm text-primary">{message}</p>}
      <button type="button" className="block w-full cursor-pointer text-sm text-primary" onClick={async () => {
        let endpoint = "";
        try {
          const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
          endpoint = sub?.endpoint || "";
          await sub?.unsubscribe();
        } catch { /* sans notifications */ }
        await memberLogout(endpoint);
      }}>Se déconnecter</button>
    </div>
  );
}
