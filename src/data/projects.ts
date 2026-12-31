import dims from "./dimensions.json";
export const categories = ["Design graphique","Image de marque","Motion design","Montage vidéo","Audiovisuel","Communication digitale"] as const;
export type Category = (typeof categories)[number];
export type Img = { src: string; alt: string; w: number; h: number };
export type Project = {
  slug: string; title: string; categories: Category[]; summary: string; objective: string; role: string; note?: string;
  cover: Img; gallery: Img[]; videos?: { title: string; src: string; type: "file" | "embed" }[];
};
const img = (name: keyof typeof dims, alt: string): Img => ({ src: `/projects/${name}.webp`, alt, w: dims[name][0], h: dims[name][1] });

// Pour ajouter un projet : copier un bloc, déposer les images dans public/projects/.
export const projects: Project[] = [
  { slug: "axa-senegal-campaign", title: "AXA Assurance Sénégal — Concept de campagne réseaux sociaux",
    categories: ["Design graphique", "Communication digitale"], note: "Projet personnel non commandité par AXA.",
    summary: "Concept de campagne pour les réseaux sociaux : cinq visuels autour de la famille, du travail, de la rentrée, de la route et de la livraison, réunis par un même système graphique.",
    objective: "Explorer une campagne cohérente, proche du quotidien, qui invite à penser à sa protection.",
    role: "Concept et design graphique (projet personnel).",
    cover: img("axa-01", "Concept AXA : Votre famille mérite le meilleur"),
    gallery: [img("axa-cover","Couverture du concept de campagne"), img("axa-01","Votre famille mérite le meilleur"), img("axa-02","Votre travail fait avancer le Sénégal"), img("axa-03","Préparez leur avenir en toute sérénité"), img("axa-04","Prenez la route en toute confiance"), img("axa-05","Chaque livraison compte")] },
  { slug: "fk2s-fondation", title: "FK2S — Fondation Khadija Saliou Solidaire",
    categories: ["Image de marque", "Design graphique"],
    summary: "Identité visuelle d'une fondation : logo, explication du symbole et déclinaisons sur t-shirts, casquette et tote bag.",
    objective: "Symboliser la solidarité et l'entraide : deux mains qui se rejoignent pour protéger un cœur.",
    role: "Design graphique : logo et déclinaisons.",
    cover: img("fk2s-05", "Tote bag FK2S"),
    gallery: [img("fk2s-01","Logo principal"), img("fk2s-02","Signification du logo"), img("fk2s-03","T-shirts"), img("fk2s-04","Casquette"), img("fk2s-05","Tote bag"), img("fk2s-06","Version monochrome sur photo")] },
  { slug: "sunu-industries", title: "Sunu Industries — Affiche & miniature TV",
    categories: ["Design graphique", "Communication digitale"],
    summary: "Visuels d'annonce pour l'émission Sunu Industries (2STV), sur la filière ameublement : une affiche verticale et une miniature 16:9.",
    objective: "Annoncer l'émission, son thème, ses invités et son horaire sur les plateformes sociales.",
    role: "Design graphique et adaptation des formats.",
    cover: img("sunu-affiche", "Affiche de l'émission Sunu Industries"),
    gallery: [img("sunu-affiche","Affiche verticale"), img("sunu-miniature","Miniature 16:9")] },
  { slug: "cours-de-renforcement", title: "Cours de renforcement — Affiche",
    categories: ["Design graphique", "Communication digitale"],
    summary: "Affiche promotionnelle pour des cours de renforcement du CI au CM2.",
    objective: "Présenter clairement l'offre, les tarifs et le contact aux parents.",
    role: "Design graphique.",
    cover: img("cours-01", "Affiche de cours de renforcement"),
    gallery: [img("cours-01","Affiche")] },
];
