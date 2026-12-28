/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Banners from "@/components/Banners";
import BottomNav from "@/components/BottomNav";
import Header from "@/components/Header";
import Install from "@/components/Install";
import Visites from "@/components/Visites";
import Socials from "@/components/Socials";
import { NAV } from "@/lib/content";
import { configured, getSettings } from "@/lib/data";
import { SITE_URL, safeUrl } from "@/lib/utils";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const socials = Object.fromEntries(["youtube", "tiktok", "instagram", "linktree"].map((k) => [k, safeUrl(s[`site.${k}`])]));
  const ld = {
    "@context": "https://schema.org", "@type": "ReligiousOrganization", name: s["site.name"], url: SITE_URL,
    logo: new URL(s["site.logo"], SITE_URL).href, foundingDate: "2011",
    address: { "@type": "PostalAddress", streetAddress: "Cité Babou Salam", addressLocality: "Rufisque", addressCountry: "SN" },
    sameAs: Object.values(socials).filter(Boolean),
  };
  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Aller au contenu</a>
      <Header name={s["site.name"]} logo={s["site.logo"]} socials={socials} />
      <main id="contenu"><Banners placement="haut" />{children}<Banners placement="bas" /></main>
      {configured && <Visites />}
      <BottomNav />
      <footer className="bg-deep pb-20 text-soft lg:pb-0">
        <div className="pattern">
          <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <img src={s["site.logo"]} alt="" width={96} height={96} className="h-24 w-24 rounded-full bg-white p-1" loading="lazy" />
              <p className="mt-4 font-title font-bold text-white">{s["site.name"]}</p>
              <p className="font-arabic mt-2 text-xl" dir="rtl" lang="ar">{s["home.arabic"]}</p>
            </div>
            <nav aria-label="Pages">
              <h2 className="mb-3 font-semibold text-white">Pages</h2>
              <ul className="grid grid-cols-1 gap-1.5 text-sm">
                {NAV.flatMap((i) => i.children ?? [{ href: i.href!, label: i.label }]).map((l) => <li key={l.href}><Link href={l.href} className="hover:underline">{l.label}</Link></li>)}
                <li><Link href="/soutenir" className="hover:underline">Soutenir le Daara</Link></li>
              </ul>
            </nav>
            <div className="text-sm">
              <h2 className="mb-3 text-base font-semibold text-white">Coordonnées</h2>
              <p>{s["site.address"]}</p>
              {s["site.email"] && <p className="mt-2 break-all"><a href={`mailto:${s["site.email"]}`}>{s["site.email"]}</a></p>}
              {s["site.phone"] && <p className="mt-2"><a href={`tel:${s["site.phone"].replace(/\s/g, "")}`}>{s["site.phone"]}</a></p>}
              <p className="mt-4">Dieuwrine : {s["dieuwrine.name"]}</p>
            </div>
            <div>
              <h2 className="mb-3 font-semibold text-white">Suivez-nous</h2>
              <Socials links={socials} size={24} />
              {safeUrl(s["site.wave"]) && <a href={s["site.wave"]} target="_blank" rel="noopener noreferrer" className="btn btn-white mt-5">Contribuer avec Wave</a>}
              <div className="mt-3"><Install className="btn border border-white bg-transparent" /></div>
            </div>
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-xs">© {new Date().getFullYear()} {s["site.name"]}</p>
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
