/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { list } from "@/lib/data";
import { safeUrl } from "@/lib/utils";

export default async function Banners({ placement }: { placement: "haut" | "accueil" | "bas" }) {
  const rows = await list("banners", { eq: { placement }, order: [["position", true]], limit: 4 });
  if (!rows.length) return null;
  return (
    <aside aria-label="Annonces" className="wrap space-y-4 py-4">
      {rows.map((b) => {
        const href = safeUrl(b.link_url);
        const box = "block overflow-hidden rounded-2xl border border-slate-200 bg-soft text-center";
        const content = (
          <>
            {safeUrl(b.image_url) && <img src={b.image_url} alt={b.title} loading={placement === "haut" ? undefined : "lazy"} className="mx-auto max-h-[420px] w-full object-contain" />}
            {(b.body || !safeUrl(b.image_url)) && <div className="p-4"><p className="font-title font-bold text-deep">{b.title}</p>{b.body && <p className="mt-1 whitespace-pre-line text-sm">{b.body}</p>}</div>}
          </>
        );
        if (!href) return <div key={b.id} className={box}>{content}</div>;
        return href.startsWith("/")
          ? <Link key={b.id} href={href} className={box}>{content}</Link>
          : <a key={b.id} href={href} target="_blank" rel="noopener noreferrer sponsored" className={box}>{content}</a>;
      })}
    </aside>
  );
}
