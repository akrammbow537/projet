"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function PinInput() {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id="pin" name="pin" type={show ? "text" : "password"} required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="current-password" className="input !pr-12 tracking-[.35em]" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer le code" : "Afficher le code"} className="absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer p-2.5 text-muted">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>
  );
}
