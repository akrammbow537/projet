import { Mail, MapPin, Phone } from "lucide-react";
import Socials from "@/components/Socials";
import { PageHero, Section } from "@/components/ui";
import { configured, getSettings } from "@/lib/data";
import { safeUrl } from "@/lib/utils";
import ContactForm from "./Form";

export const metadata = { title: "Contact", description: "Contacter le Daara Khitmatoul Khadim, Cité Babou Salam, Rufisque." };

export default async function Page() {
  const s = await getSettings();
  const map = s["site.map"].startsWith("https://www.google.com/maps/embed") ? s["site.map"] : "";
  return (
    <>
      <PageHero title="Contact" />
      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <ContactForm enabled={configured} />
          <div className="space-y-5">
            <p className="flex gap-3"><MapPin className="shrink-0 text-primary" />{s["site.address"]}</p>
            <p className="flex gap-3"><Mail className="shrink-0 text-primary" />{s["site.email"] || "Adresse e-mail à venir"}</p>
            <p className="flex gap-3"><Phone className="shrink-0 text-primary" />{s["site.phone"] || "Numéro de téléphone à venir"}</p>
            <div className="text-primary"><Socials links={Object.fromEntries(["youtube", "tiktok", "instagram", "linktree"].map((k) => [k, safeUrl(s[`site.${k}`])]))} size={28} /></div>
            {map ? <iframe src={map} title="Localisation du Daara" loading="lazy" className="h-80 w-full rounded-2xl border-0" />
              : <a className="btn btn-line" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s["site.address"])}`} target="_blank" rel="noopener noreferrer">Rechercher sur Google Maps</a>}
          </div>
        </div>
      </Section>
    </>
  );
}
