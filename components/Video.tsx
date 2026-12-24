"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { Play } from "lucide-react";

// Le lecteur YouTube n'est chargé qu'au clic (rapidité et vie privée).
export default function Video({ id, title, thumbnail }: { id: string; title: string; thumbnail?: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-deep">
      {on ? (
        <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button onClick={() => setOn(true)} className="group absolute inset-0 h-full w-full cursor-pointer" aria-label={`Lire la vidéo : ${title}`}>
          <img src={thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white shadow-lg group-hover:bg-deep"><Play fill="currentColor" /></span>
        </button>
      )}
    </div>
  );
}
