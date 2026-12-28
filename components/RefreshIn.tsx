"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Recharge les données de la page après un délai (arrivée du message de bienvenue). */
export default function RefreshIn({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setTimeout(() => router.refresh(), (seconds + 3) * 1000);
    return () => clearTimeout(t);
  }, [seconds, router]);
  return null;
}
