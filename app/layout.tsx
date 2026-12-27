import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "./globals.css";
import { getSettings } from "@/lib/data";
import { SITE_URL, hex } from "@/lib/utils";

// Pages publiques mises en cache et régénérées au plus toutes les 60 s ;
// l'administration reste dynamique (cookies) et purge le cache à chaque modification.
export const revalidate = 60;
export const viewport: Viewport = { themeColor: "#0b3556" };

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = "Daara Khitmatoul Khadim – Rufisque";
  const description = "Site officiel du Daara Khitmatoul Khadim à Rufisque (Cité Babou Salam), créé en 2011. Dieuwrine Serigne Talla Khouma : histoire, événements, actualités et AL KHITMAH TV.";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s | Daara Khitmatoul Khadim" },
    description,
    keywords: ["Daara Khitmatoul Khadim", "Daara Rufisque", "Serigne Talla Khouma", "Thiant annuel", "Gamou", "Magal de Touba", "AL KHITMAH TV"],
    icons: { icon: s["site.logo"], apple: "/icons/apple-180.png" },
    appleWebApp: { capable: true, title: "Daara KK" },
    openGraph: { title, description, type: "website", locale: "fr_SN", siteName: s["site.name"], images: [s["site.hero_image"]] },
    twitter: { card: "summary_large_image", title, description, images: [s["site.hero_image"]] },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const vars = {
    "--primary": hex(s["site.color_primary"], "#1f6f9f"),
    "--accent": hex(s["site.color_accent"], "#2d8cc4"),
    "--deep": hex(s["site.color_deep"], "#0b3556"),
  } as React.CSSProperties;
  return (
    <html lang="fr" dir="ltr">
      <body style={vars} className="font-sans antialiased">{children}</body>
    </html>
  );
}
