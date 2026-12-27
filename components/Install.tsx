"use client";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";

type Prompt = Event & { prompt: () => Promise<void> };
// L'invitation du navigateur arrive une seule fois : on la garde dès le chargement.
let saved: Prompt | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); saved = e as Prompt; });
}

export default function Install({ className = "btn btn-white" }: { className?: string }) {
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState("");
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    const done = () => setInstalled(true);
    window.addEventListener("appinstalled", done);
    return () => window.removeEventListener("appinstalled", done);
  }, []);
  if (installed) return null;
  return (
    <div>
      <button type="button" className={className} onClick={async () => {
        if (saved) { await saved.prompt(); saved = null; return; }
        const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        setHelp(ios
          ? "Sur iPhone : ouvrez ce site dans Safari, touchez le bouton Partager, puis « Sur l'écran d'accueil »."
          : "Ouvrez le menu du navigateur (⋮), puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».");
      }}><Download size={16} />Installer l&apos;application</button>
      {help && <p role="status" className="mx-auto mt-3 max-w-xs rounded-lg bg-white p-3 text-sm text-deep">{help}</p>}
    </div>
  );
}
