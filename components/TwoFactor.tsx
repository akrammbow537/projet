"use client";
/* eslint-disable @next/next/no-img-element */
import { createBrowserClient } from "@supabase/ssr";
import { useEffect, useRef, useState } from "react";

const db = () => createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

// Code à 6 chiffres (application d'authentification). Premier passage : association du téléphone.
export default function TwoFactor() {
  const [factor, setFactor] = useState<{ id: string; qr?: string; secret?: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const mfa = db().auth.mfa;
      const { data, error } = await mfa.listFactors();
      if (error) return setError("Vérification indisponible. Rechargez la page.");
      if (data.totp[0]) return setFactor({ id: data.totp[0].id });
      for (const f of data.all) if (f.status === "unverified") await mfa.unenroll({ factorId: f.id });
      const res = await mfa.enroll({ factorType: "totp" });
      if (res.error) return setError("Activation impossible. Rechargez la page.");
      setFactor({ id: res.data.id, qr: res.data.totp.qr_code, secret: res.data.totp.secret });
    })();
  }, []);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault();
      if (!factor) return;
      const code = String(new FormData(e.currentTarget).get("code"));
      setBusy(true); setError("");
      const { error } = await db().auth.mfa.challengeAndVerify({ factorId: factor.id, code });
      if (error) { setError("Code incorrect ou expiré."); setBusy(false); } else window.location.assign("/admin");
    }}>
      {factor?.qr && (
        <>
          <p className="text-sm">1. Installez Google Authenticator sur votre téléphone. 2. Scannez ce dessin (ou saisissez la clé). 3. Tapez le code affiché.</p>
          <img src={factor.qr} alt="QR code à scanner" className="mx-auto h-44 w-44" />
          <p className="break-all text-center font-mono text-xs">{factor.secret}</p>
        </>
      )}
      <label className="block"><span className="label">Code à 6 chiffres</span><input name="code" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" className="input" /></label>
      {error && <p role="alert" className="rounded-lg border-2 border-deep p-3 text-deep">⚠ {error}</p>}
      <button className="btn" disabled={!factor || busy}>{busy ? "Patientez…" : "Valider"}</button>
    </form>
  );
}
