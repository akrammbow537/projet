import Link from "next/link";
import { CalendarDays, Heart, Images, Newspaper, PlayCircle, UserRound, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = { events: CalendarDays, news: Newspaper, videos: PlayCircle, photos: Images, member: UserRound, give: Heart };
export type Quick = { href: string; label: string; hint: string; icon: keyof typeof ICONS };

export default function QuickLinks({ items }: { items: Quick[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((q) => {
        const Icon = ICONS[q.icon];
        const inner = (
          <>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft text-primary"><Icon size={22} aria-hidden="true" /></span>
            <span className="mt-3 block font-title font-semibold leading-tight text-deep">{q.label}</span>
            <span className="mt-1 block text-xs text-muted">{q.hint}</span>
          </>
        );
        const cls = "card block h-full p-4 transition hover:-translate-y-0.5 active:scale-[.98]";
        return (
          <li key={q.href}>
            {q.href.startsWith("/") ? <Link href={q.href} className={cls}>{inner}</Link> : <a href={q.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>}
          </li>
        );
      })}
    </ul>
  );
}
