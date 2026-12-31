export const skills = [
  { n: "01", title: "Design graphique", icon: "pen", items: ["Identité de marque","Création de logo","Identité visuelle","Design publicitaire","Visuels réseaux sociaux","Design éditorial","Direction artistique","Supports imprimés"] },
  { n: "02", title: "Motion design", icon: "motion", items: ["Animation de logo","Graphismes animés","Typographie animée","Effets visuels","Animation vidéo","Publicité digitale"] },
  { n: "03", title: "Vidéo & audiovisuel", icon: "video", items: ["Montage vidéo","Production vidéo","Narration visuelle","Vidéos promotionnelles","Photographie","Vidéographie","Diffusion en direct"] },
  { n: "04", title: "Communication digitale", icon: "com", items: ["Community management","Stratégie réseaux sociaux","Création de contenu","Image de marque en ligne","Planning éditorial","Gestion des réseaux sociaux"] },
] as const;
// Pour utiliser un logo officiel : déposer le fichier dans public/images/ et remplir "logo".
export const software: { group: string; tools: { name: string; mono: string; color: string; logo?: string }[] }[] = [
  { group: "Suite Adobe", tools: [
    { name: "Adobe Photoshop", mono: "Ps", color: "#31A8FF" }, { name: "Adobe Illustrator", mono: "Ai", color: "#FF9A00" },
    { name: "Adobe Premiere Pro", mono: "Pr", color: "#9999FF" }, { name: "Adobe After Effects", mono: "Ae", color: "#B9A4FF" },
    { name: "Adobe Lightroom Classic", mono: "LrC", color: "#31C5F0" } ] },
  { group: "Autres outils", tools: [ { name: "CapCut", mono: "Cc", color: "#FFFFFF" }, { name: "vMix", mono: "vM", color: "#8FD14F" } ] },
];
