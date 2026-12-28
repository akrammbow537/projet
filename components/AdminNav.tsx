"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Sur téléphone : rubriques sur une ligne qui défile ; sur ordinateur : colonne.
export default function AdminNav({ links, children }: { links: [string, string][]; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <nav aria-label="Rubriques" className="-mx-4 mt-3 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:mt-4 lg:flex-col lg:overflow-visible lg:px-0">
      {links.map(([k, l]) => {
        const href = `/admin${k && "/" + k}`;
        const on = k ? path === href || path.startsWith(href + "/") : path === href;
        return <Link key={k} href={href} prefetch={false} aria-current={on ? "page" : undefined} className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm lg:py-2 ${on ? "bg-white font-semibold text-deep" : "bg-white/10 hover:bg-white/15 lg:bg-transparent"}`}>{l}</Link>;
      })}
      {children}
    </nav>
  );
}
