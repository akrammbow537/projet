"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Compte les pages vues sans cookie ni donnée personnelle.
export default function Visites() {
  const path = usePathname();
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    let first = false;
    try { first = localStorage.getItem("daara_visite") !== today; localStorage.setItem("daara_visite", today); } catch { /* navigation privée */ }
    fetch("/api/visite", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ path, first }) }).catch(() => {});
  }, [path]);
  return null;
}
