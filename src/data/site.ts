export const site = {
  name: "Akram Ibrahim Mbow",
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: "Akram Ibrahim Mbow | Graphiste & Créatif digital",
  description: "Portfolio professionnel d'Akram Ibrahim Mbow, Graphiste, Motion Designer, Monteur vidéo et Community Manager basé à Dakar, Sénégal.",
  // Mettre votre portrait dans public/images/ puis écrire ici, ex. "/images/portrait.jpg"
  portrait: "/images/portrait.jpg" as string,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  behance: "https://www.behance.net/akramembow",
  senactuplus: "https://senactuplus.vercel.app/",
  senactuTiktok: "https://www.tiktok.com/@sen.actu4?_r=1&_t=ZG-9CgO5n1znfd",
  whatsapp: [
    { number: "+221 76 529 13 73", url: "https://wa.me/221765291373", label: "Écrivez-moi sur WhatsApp" },
    { number: "+221 75 459 08 72", url: "https://wa.me/221754590872", label: "Discutons sur WhatsApp" },
  ],
};
export const nav = [
  ["À propos", "/#about"], ["Parcours", "/#experience"], ["Compétences", "/#skills"],
  ["Projets", "/#works"], ["Senactuplus", "/#senactuplus"], ["Contact", "/#contact"],
] as const;
