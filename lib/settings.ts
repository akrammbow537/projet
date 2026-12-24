// Tous les textes, images et liens modifiables depuis /admin/parametres.
// Les clés « site.* » sont réservées à l'administrateur principal (voir les règles RLS).
// Une valeur vide = information encore à compléter.
export type FieldType = "text" | "textarea" | "image" | "color" | "url";
export type SettingField = { key: string; label: string; type: FieldType; value: string };
export type SettingGroup = { title: string; fields: SettingField[] };

const f = (key: string, label: string, value = "", type: FieldType = "text"): SettingField => ({ key, label, value, type });
const area = (key: string, label: string, value = "") => f(key, label, value, "textarea");

export const GROUPS: SettingGroup[] = [
  { title: "Identité du site", fields: [
    f("site.name", "Nom officiel", "DAARA KHITMATOUL KHADIM"),
    f("site.logo", "Logo", "/images/logo.png", "image"),
    f("site.color_primary", "Bleu principal", "#1F6F9F", "color"),
    f("site.color_accent", "Bleu du logo", "#2D8CC4", "color"),
    f("site.color_deep", "Bleu profond", "#0B3556", "color"),
  ] },
  { title: "Accueil", fields: [
    f("site.hero_image", "Image de fond", "/images/touba.jpg", "image"),
    f("home.hero_credit", "Légende de l'image de fond", "Grande Mosquée de Touba"),
    f("home.welcome", "Message de bienvenue", "Dalal ak Diam ci Daara Khitmatoul Khadim"),
    f("home.arabic", "Devise en arabe", "إِنَّ الدِّينَ عِنْدَ اللَّهِ الْإِسْلَامُ"),
    f("home.motto", "Devise en lettres latines", "INNA DINA INDALAHI ISLAM"),
    area("home.mission", "Présentation courte de la mission", "Depuis 2011, à Rufisque, faire connaître le travail de Serigne Touba, ses enseignements et son héritage spirituel."),
    area("home.intro", "Texte de bienvenue", "Créé en 2011 à Rufisque sous le ndiguel de Serigne Sidy Makhtar Backé, alors Khalife général des Mourides, le Daara Khitmatoul Khadim a pour vocation d'amener les populations de Rufisque à s'intéresser au travail de Serigne Touba."),
  ] },
  { title: "Notre Daara", fields: [
    area("daara.presentation", "Présentation générale", "Le Daara Khitmatoul Khadim est une structure religieuse établie à Rufisque, à la Cité Babou Salam. Il a été créé en 2011 et il est conduit par le Dieuwrine Serigne Talla Khouma."),
    area("daara.origins", "Origines", "Le Daara a été créé sous le ndiguel de Serigne Sidy Makhtar Backé, alors Khalife général des Mourides. Cette origine est un élément fondamental de son identité."),
    area("daara.mission", "Mission", "Amener les populations de Rufisque à s'intéresser au travail de Serigne Touba, à ses enseignements et à son héritage spirituel."),
    area("daara.vision", "Vision"),
    area("daara.goals", "Objectifs"),
    area("daara.values", "Valeurs"),
    area("daara.commitment", "Engagement spirituel"),
    area("daara.service", "Importance du service de Serigne Touba"),
  ] },
  { title: "Notre histoire", fields: [
    area("history.intro", "Introduction", "En 2011, sous le ndiguel de Serigne Sidy Makhtar Backé, alors Khalife général des Mourides, naît à Rufisque le Daara Khitmatoul Khadim."),
    area("history.reason", "Raison de la création", "Le Daara a été créé pour amener les populations de Rufisque à s'intéresser au travail de Serigne Touba et à ses enseignements."),
  ] },
  { title: "Le Dieuwrine", fields: [
    f("dieuwrine.name", "Nom complet", "SERIGNE TALLA KHOUMA"),
    f("dieuwrine.role", "Fonction", "Dieuwrine du Daara Khitmatoul Khadim"),
    f("dieuwrine.photo", "Portrait officiel", "", "image"),
    area("dieuwrine.presentation", "Présentation"),
    area("dieuwrine.biography", "Biographie"),
    area("dieuwrine.path", "Parcours"),
    area("dieuwrine.commitment", "Engagement"),
    area("dieuwrine.vision", "Vision"),
    area("dieuwrine.message", "Message officiel"),
    f("dieuwrine.video", "Vidéo du message (lien YouTube)", "", "url"),
  ] },
  { title: "Événements", fields: [
    area("thiant.history", "Thiant : histoire"),
    area("thiant.origin", "Thiant : origine", "Le Thiant annuel trouve son origine dans le ndiguel de Cheikh Sidy Makhtar adressé à Serigne Talla."),
    area("thiant.meaning", "Thiant : signification"),
    area("thiant.goals", "Thiant : objectifs"),
    area("gamou.meaning", "Gamou : signification", "Le Gamou (Mawlid) célèbre la naissance du Prophète Mouhamed (paix et salut sur lui)."),
    area("gamou.daara", "Gamou : au Daara"),
    area("magal.meaning", "Magal : importance spirituelle", "Le Grand Magal de Touba commémore le départ en exil de Cheikh Ahmadou Bamba, dans un esprit de reconnaissance envers Dieu."),
    area("magal.daara", "Magal : activités et participation du Daara"),
    area("laylatoul-qadr.meaning", "Laylatoul Qadr : présentation", "Laylatoul Qadr, la Nuit du Destin, est célébrée durant les dix dernières nuits du mois de Ramadan."),
    area("laylatoul-qadr.daara", "Laylatoul Qadr : activités du Daara"),
    area("ramadan.meaning", "Ramadan : présentation", "Le Ramadan est le mois du jeûne, de la prière et de la lecture du Coran."),
    area("ramadan.daara", "Ramadan : activités du Daara"),
  ] },
  { title: "Soutien", fields: [
    area("support.text", "Pourquoi soutenir le Daara", "Le soutien des talibés et des sympathisants accompagne les activités religieuses et les projets du Daara. Chaque participation compte, qu'elle soit financière, matérielle ou donnée en temps."),
    f("site.wave", "Lien de paiement Wave", "https://pay.wave.com/m/M_sn_grBTSa-rnfQl", "url"),
  ] },
  { title: "Coordonnées et réseaux", fields: [
    f("site.address", "Adresse", "Rufisque, Cité Babou Salam, Sénégal"),
    f("site.email", "Adresse e-mail"),
    f("site.phone", "Téléphone"),
    f("site.map", "Google Maps : adresse « src » du code d'intégration", "", "url"),
    f("site.youtube", "YouTube", "https://youtube.com/@alkhitmahtv", "url"),
    f("site.tiktok", "TikTok", "https://www.tiktok.com/@dkkhitmatoulkhadim1", "url"),
    f("site.instagram", "Instagram", "https://instagram.com/daara_khitmatoulkhadim", "url"),
    f("site.linktree", "Linktree", "https://linktr.ee/daarakhitmatoulkhadim", "url"),
  ] },
];

export type Settings = Record<string, string>;
export const DEFAULTS: Settings = Object.fromEntries(GROUPS.flatMap((g) => g.fields.map((x) => [x.key, x.value])));
export const FIELDS: SettingField[] = GROUPS.flatMap((g) => g.fields);
