"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav } from "@/data/site";

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const s = () => setSolid(scrollY > 20); s();
    addEventListener("scroll", s, { passive: true });
    return () => removeEventListener("scroll", s);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300 ${solid || open ? "bg-[#182B49]/95 shadow-lg backdrop-blur" : ""}`}>
      <nav aria-label="Principale" className="wrap flex h-18 items-center justify-between">
        <Link href="/" className="display text-xl">AKRAM<span className="gold-text">.</span></Link>
        <ul className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {nav.map(([l, h]) => <li key={h}><Link className="underline-grow" href={h}>{l}</Link></li>)}
        </ul>
        <Link href="/#contact" className="btn btn-gold hidden !py-2.5 lg:inline-flex">Collaborons</Link>
        <button className="p-2 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <ul id="mobile-menu" className="wrap flex flex-col gap-1 pb-6 lg:hidden">
          {nav.map(([l, h]) => <li key={h}><Link className="display block py-3 text-2xl" href={h} onClick={() => setOpen(false)}>{l}</Link></li>)}
        </ul>
      )}
    </header>
  );
}
