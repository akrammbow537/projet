"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Heart, Menu, X } from "lucide-react";
import { NAV } from "@/lib/content";
import Socials from "./Socials";

export default function Header({ name, logo, socials }: { name: string; logo: string; socials: Record<string, string> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest("[data-sub]")) setSub(null);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", close); };
  }, []);
  const active = (h?: string) => h === path || (h && h !== "/" && path.startsWith(h + "/"));
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="hidden bg-deep text-white lg:block">
        <div className="wrap flex h-9 items-center justify-between text-xs">
          <span>Rufisque, Cité Babou Salam · Sénégal</span>
          <Socials links={socials} size={15} />
        </div>
      </div>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt={`Logo ${name}`} width={52} height={52} className="h-13 w-13 shrink-0" />
          <span className="font-title text-xs font-bold leading-tight text-deep sm:text-sm xl:max-w-40">{name}</span>
        </Link>
        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => item.children ? (
            <div key={item.label} data-sub className="relative">
              <button type="button" onClick={() => setSub(sub === item.label ? null : item.label)} aria-expanded={sub === item.label} className="flex cursor-pointer items-center gap-1 whitespace-nowrap px-2.5 py-2 text-sm font-medium text-deep hover:text-primary">{item.label}<ChevronDown size={14} /></button>
              <div hidden={sub !== item.label} className="absolute left-0 top-full w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                {item.children.map((c) => <Link key={c.href} href={c.href} onClick={() => setSub(null)} className="block rounded-lg px-3 py-2 text-sm hover:bg-soft">{c.label}</Link>)}
              </div>
            </div>
          ) : (
            <Link key={item.href} href={item.href!} className={`px-2.5 py-2 text-sm font-medium hover:text-primary ${active(item.href) ? "text-primary underline underline-offset-8" : "text-deep"}`}>{item.label}</Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Link href="/soutenir" className="btn !px-3.5 !py-2.5"><Heart size={16} /><span className="hidden sm:inline">Soutenir le Daara</span><span className="sm:hidden">Soutenir</span></Link>
          <button className="p-2 text-deep lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu mobile" className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          {NAV.flatMap((i) => i.children ?? [{ href: i.href!, label: i.label }]).map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block border-b border-slate-100 py-3 font-medium ${active(l.href) ? "text-primary" : "text-deep"}`}>{l.label}</Link>
          ))}
          <div className="py-4 text-primary"><Socials links={socials} size={22} /></div>
        </nav>
      )}
    </header>
  );
}
