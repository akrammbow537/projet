"use client";
import { useState } from "react";

export default function Share({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const links = [
    ["WhatsApp", `https://wa.me/?text=${t}%20${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`],
    ["X", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
    ["Telegram", `https://t.me/share/url?url=${u}&text=${t}`],
  ];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-deep">Partager :</span>
      {links.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="chip">{name}</a>)}
      <button className="chip cursor-pointer" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); } catch { /* presse-papiers indisponible */ } }}>{copied ? "Lien copié" : "Copier le lien"}</button>
    </div>
  );
}
