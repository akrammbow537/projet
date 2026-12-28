"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { memberLogin, memberRegister } from "@/app/(site)/membres/actions";
import { ActionForm } from "./admin";

function Password({ label, autoComplete }: { label: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor="password" className="label">{label}</label>
      <div className="relative">
        <input id="password" name="password" type={show ? "text" : "password"} required minLength={8} maxLength={72} autoComplete={autoComplete} className="input !pr-12" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer p-2.5 text-muted">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  );
}

const Email = () => <label className="block"><span className="label">Adresse e-mail</span><input name="email" type="email" required maxLength={120} autoComplete="email" inputMode="email" autoCapitalize="none" className="input" /></label>;
const FORM = "space-y-4 [&>button]:w-full [&>button]:py-3.5";

export default function AuthForms() {
  const [tab, setTab] = useState<"new" | "login">("login");
  return (
    <div className="card p-5 sm:p-7">
      <div role="group" aria-label="Compte" className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-soft p-1">
        {([["login", "Se connecter"], ["new", "Créer un compte"]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`cursor-pointer rounded-full py-2.5 text-sm font-semibold transition ${tab === k ? "bg-white text-deep shadow" : "text-muted"}`}>{l}</button>
        ))}
      </div>
      {tab === "login" ? (
        <ActionForm key="login" action={memberLogin} submit="Entrer" className={FORM}>
          <Email />
          <Password label="Mot de passe de l'application" autoComplete="current-password" />
        </ActionForm>
      ) : (
        <ActionForm key="new" action={memberRegister} submit="Créer mon compte" className={FORM}>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="label">Prénom</span><input name="first" required maxLength={60} autoComplete="given-name" className="input" /></label>
            <label className="block"><span className="label">Nom</span><input name="last" required maxLength={60} autoComplete="family-name" className="input" /></label>
          </div>
          <Email />
          <Password label="Choisissez un mot de passe" autoComplete="new-password" />
          <p className="text-xs text-muted">Au moins 8 caractères. Ne mettez pas le mot de passe de votre boîte e-mail.</p>
        </ActionForm>
      )}
    </div>
  );
}
