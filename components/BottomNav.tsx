"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Heart, House, Newspaper, UserRound } from "lucide-react";

const ITEMS = [
  ["/", "Accueil", House], ["/evenements", "Événements", CalendarDays], ["/actualites", "Actualités", Newspaper],
  ["/membres", "Membres", UserRound], ["/soutenir", "Soutenir", Heart],
] as const;

// Barre d'application, sur téléphone et tablette.
export default function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigation rapide" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(11,53,86,.08)] backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.map(([href, label, Icon]) => {
          const on = href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${on ? "text-primary" : "text-muted"}`}>
                <span className={`rounded-full px-3 py-1 transition ${on ? "bg-soft" : ""}`}><Icon size={20} strokeWidth={on ? 2.5 : 2} aria-hidden="true" /></span>{label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
