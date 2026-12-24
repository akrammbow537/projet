"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Ev = { id: string; slug: string; title: string; event_date: string | null; start_time?: string | null; location?: string | null };

export default function Calendar({ events, today }: { events: Ev[]; today: string }) {
  const [month, setMonth] = useState(today.slice(0, 7));
  const [y, m] = month.split("-").map(Number);
  const shift = (d: number) => setMonth(new Date(Date.UTC(y, m - 1 + d, 1)).toISOString().slice(0, 7));
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const inMonth = events.filter((e) => e.event_date?.startsWith(month)).sort((a, b) => a.event_date!.localeCompare(b.event_date!));
  const label = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 1)));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => shift(-1)} aria-label="Mois précédent" className="cursor-pointer p-2"><ChevronLeft /></button>
          <strong className="font-title capitalize text-deep">{label}</strong>
          <button onClick={() => shift(1)} aria-label="Mois suivant" className="cursor-pointer p-2"><ChevronRight /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"].map((d) => <span key={d} className="py-1 text-xs font-semibold text-muted">{d}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const date = `${month}-${String(i + 1).padStart(2, "0")}`;
            const has = inMonth.some((e) => e.event_date === date);
            return <span key={date} className={`rounded-lg py-2 ${has ? "bg-primary font-bold text-white" : date === today ? "border border-primary" : ""}`}>{i + 1}</span>;
          })}
        </div>
      </div>
      <ul className="space-y-3">
        {inMonth.length === 0 && <li className="empty">Aucun événement confirmé pour ce mois.</li>}
        {inMonth.map((e) => (
          <li key={e.id} className="card p-4">
            <p className="text-xs font-semibold text-primary">{Number(e.event_date!.slice(8))} {label}{e.start_time ? ` · ${e.start_time.slice(0, 5)}` : ""} · {e.event_date! >= today ? "À venir" : "Passé"}</p>
            <Link href={`/evenements/edition/${e.slug}`} className="font-title font-semibold text-deep hover:underline">{e.title}</Link>
            {e.location && <p className="text-sm text-muted">{e.location}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
