export type Experience = { org: string; role: string; period: string; field: string; text?: string; missions: string[]; featured?: boolean };
// "" = information non affichée sur le site
export const experiences: Experience[] = [
  { org: "2STV — Télévision Sénégalaise", role: "Community Management / Communication digitale", period: "1 an", field: "Télévision", featured: true,
    text: "Une expérience au cœur d'un environnement télévisuel professionnel.",
    missions: ["Communication digitale", "Valorisation des programmes télévisés", "Création et adaptation de contenus", "Publication sur les plateformes sociales", "Univers audiovisuel et médiatique"] },
  { org: "Senactuplus", role: "Fondateur", period: "", field: "Média digital d'actualité",
    missions: ["Création et développement du média", "Identité visuelle", "Stratégie éditoriale", "Community Management", "Création de contenus digitaux", "Développement sur les réseaux sociaux"] },
  { org: "Le Dakarois Media Sénégal", role: "Graphiste & Community Manager", period: "Juillet — Décembre 2025", field: "Média",
    missions: ["Supports de communication", "Visuels pour ONG et institutions", "Communication digitale", "Création graphique"] },
  { org: "Color Paps", role: "Design graphique", period: "2024", field: "Design",
    text: "Conception graphique et développement de compétences créatives.", missions: [] },
  { org: "Fabi Events", role: "", period: "Novembre — Décembre 2026", field: "Événementiel",
    missions: ["Conception de supports de communication pour de très grandes institutions au Sénégal"] },
];
