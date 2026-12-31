# Portfolio V2 — Akram Ibrahim Mbow

    npm install
    npm run dev      # http://localhost:3000
    npm run build

## Modifier le contenu
| Quoi | Où |
|---|---|
| Portrait | `public/images/` puis `portrait` dans `src/data/site.ts` |
| Projets, vidéos | `src/data/projects.ts` (+ `src/data/dimensions.json` pour la taille des nouvelles images) |
| Expériences (Fabi Events) | `src/data/experiences.ts` |
| Compétences, logiciels | `src/data/skills.ts` |
| Réseaux | `src/data/socials.ts` |
| Messages du formulaire | Supabase, table `contact_messages` (`src/data/supabase.ts`) |
| E-mail affiché | variable de `.env.example` |

Une vidéo : `videos: [{ title: "Spot", src: "/videos/spot.mp4", type: "file" }]` (fichier dans `public/videos/`).

## Mise en ligne
Importer le dossier sur Vercel (framework Next.js, aucun réglage requis), puis renseigner les variables.
