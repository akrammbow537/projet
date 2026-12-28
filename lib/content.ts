// Listes fixes et contenu de repli (affiché tant que Supabase n'est pas configuré).
export const NAV = [
  { href: "/", label: "Accueil" },
  { label: "Le Daara", children: [
    { href: "/daara", label: "Présentation" }, { href: "/histoire", label: "Notre histoire" },
    { href: "/dieuwrine", label: "Le Dieuwrine" }, { href: "/activites", label: "Nos activités" } ] },
  { href: "/evenements", label: "Événements" },
  { href: "/actualites", label: "Actualités" },
  { label: "Médias", children: [
    { href: "/galerie", label: "Galerie photos" }, { href: "/videos", label: "Vidéos" }, { href: "/al-khitmah-tv", label: "AL KHITMAH TV" } ] },
  { href: "/contact", label: "Contact" },
  { href: "/membres", label: "Membres" },
] as { href?: string; label: string; children?: { href: string; label: string }[] }[];

export const EVENT_KINDS = [
  { slug: "thiant", label: "Thiant annuel", sections: [["history", "Histoire"], ["origin", "Origine"], ["meaning", "Signification"], ["goals", "Objectifs"]] },
  { slug: "gamou", label: "Gamou", sections: [["meaning", "Signification"], ["daara", "Au Daara"]] },
  { slug: "magal", label: "Magal de Touba", sections: [["meaning", "Importance spirituelle"], ["daara", "Le Daara au Magal"]] },
  { slug: "laylatoul-qadr", label: "Laylatoul Qadr", sections: [["meaning", "Présentation"], ["daara", "Au Daara"]] },
  { slug: "ramadan", label: "Ramadan", sections: [["meaning", "Présentation"], ["daara", "Au Daara"]] },
];

export const PHOTO_CATEGORIES: [string, string][] = [
  ["thiant", "Thiant annuel"], ["gamou", "Gamou"], ["magal", "Magal"], ["laylatoul-qadr", "Laylatoul Qadr"],
  ["ramadan", "Ramadan"], ["activites", "Activités du Daara"], ["rencontres", "Rencontres"], ["archives", "Archives"],
];

export const VIDEO_CATEGORIES: [string, string][] = [
  ["emissions", "Émissions"], ["conferences", "Conférences"], ["reportages", "Reportages"], ["ceremonies", "Cérémonies"],
  ["interviews", "Interviews"], ["enseignements", "Enseignements religieux"], ["archives", "Archives"], ["retransmissions", "Retransmissions"],
];

export const FALLBACK = {
  categories: ["Actualités du Daara", "Communiqués officiels", "Événements", "Activités religieuses", "Activités du Dieuwrine", "Reportages", "Annonces", "Vie du Daara", "Solidarité"]
    .map((name, i) => ({ id: String(i), name, slug: name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-") })),
  activities: [
    ["Enseignement religieux", "enseignement-religieux"], ["Transmission des enseignements de Serigne Touba", "enseignements-de-serigne-touba"],
    ["Récitation du Saint Coran", "recitation-du-coran"], ["Zikr", "zikr"], ["Rencontres spirituelles", "rencontres-spirituelles"],
    ["Conférences religieuses", "conferences"], ["Causeries", "causeries"], ["Activités communautaires", "activites-communautaires"],
    ["Actions sociales", "actions-sociales"], ["Activités des talibés", "activites-des-talibes"],
  ].map(([title, slug]) => ({ id: slug, title, slug, description: "", image_url: "", video_urls: "", gallery_id: null })),
  historical_milestones: [
    { id: "1", period: "2011", title: "Création du Daara Khitmatoul Khadim", description: "Le Daara est créé sous le ndiguel de Serigne Sidy Makhtar Backé, alors Khalife général des Mourides." },
    { id: "2", period: "À partir de 2011", title: "Développement des activités", description: "Les activités se développent autour de la mission du Daara." },
    { id: "3", period: "Thiant annuel", title: "Une rencontre spirituelle", description: "Le Thiant annuel est issu du ndiguel de Cheikh Sidy Makhtar adressé à Serigne Talla." },
  ],
};
