"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";

type Photo = { id: string; url: string; caption?: string | null; year?: number | null };

export default function Lightbox({ photos }: { photos: Photo[] }) {
  const [i, setI] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const move = useCallback((d: number) => { setZoom(false); setI((v) => (v === null ? v : (v + d + photos.length) % photos.length)); }, [photos.length]);
  useEffect(() => {
    if (i === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [i, move]);
  const p = i === null ? null : photos[i];
  const btn = "rounded-full bg-white/15 p-2.5 text-white hover:bg-white/30 cursor-pointer";
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((ph, n) => (
          <li key={ph.id}>
            <button onClick={() => { setZoom(false); setI(n); }} className="block w-full cursor-zoom-in overflow-hidden rounded-xl">
              <img src={ph.url} alt={ph.caption || "Photo du Daara"} loading="lazy" className="aspect-square w-full object-cover transition hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {p && (
        <div role="dialog" aria-modal="true" aria-label="Visionneuse" className="fixed inset-0 z-50 flex flex-col bg-deep/95">
          <div className="flex justify-end gap-2 p-3">
            <button className={btn} onClick={() => setZoom(!zoom)} aria-label="Zoom">{zoom ? <ZoomOut /> : <ZoomIn />}</button>
            <button className={btn} onClick={() => setI(null)} aria-label="Fermer" autoFocus><X /></button>
          </div>
          <div className={`min-h-0 flex-1 px-2 ${zoom ? "overflow-auto" : "flex items-center justify-center"}`}>
            <img src={p.url} alt={p.caption || "Photo du Daara"} className={zoom ? "w-[200%] max-w-none" : "max-h-full max-w-full object-contain"} />
          </div>
          <div className="flex items-center justify-between gap-3 p-3 text-white">
            <button className={btn} onClick={() => move(-1)} aria-label="Photo précédente"><ChevronLeft /></button>
            <p className="text-center text-sm">{p.caption}{p.year ? ` · ${p.year}` : ""}</p>
            <button className={btn} onClick={() => move(1)} aria-label="Photo suivante"><ChevronRight /></button>
          </div>
        </div>
      )}
    </>
  );
}
