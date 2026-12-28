# Daara Khitmatoul Khadim : site officiel

Site institutionnel et espace d'administration du Daara Khitmatoul Khadim (Rufisque, Cité Babou Salam).

Next.js (App Router) · React · TypeScript · Tailwind CSS · Framer Motion · Lucide · Supabase (PostgreSQL, Auth, Storage).

## Installation

Il faut Node.js 20.9 ou plus récent.

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

Sans Supabase, le site s'affiche avec le contenu institutionnel confirmé. L'administration et le formulaire de contact restent désactivés.

## Configurer Supabase

1. Créer un projet sur https://supabase.com.
2. **SQL Editor** : exécuter `supabase/schema.sql`, puis `supabase/seed.sql` (une seule fois).
3. **Authentication > Sign In / Providers** : désactiver « Allow new users to sign up ».
4. **Authentication > Users > Add user** : créer votre compte (cocher « Auto Confirm User »).
5. **SQL Editor** : vous nommer administrateur principal.

```sql
insert into public.administrators(user_id, role)
select id, 'admin' from public.profiles where email = 'VOTRE-EMAIL';
```

6. **Project Settings > API** : copier l'URL et la clé `anon` (ou `publishable`) dans `.env.local`.

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site (SEO, partages) |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique. **Jamais la clé `service_role`.** |

Ne jamais enregistrer `.env.local` sur GitHub.

## Mettre en ligne (Vercel)

1. https://vercel.com > **Add New > Project** > importer ce dépôt GitHub.
2. Ajouter les trois variables ci-dessus (**Environment Variables**).
3. **Deploy**. Mettre ensuite l'adresse obtenue dans `NEXT_PUBLIC_SITE_URL` et redéployer.
4. Déclarer `https://votre-adresse/sitemap.xml` dans Google Search Console.

GitHub Pages ne convient pas : le site a besoin d'un serveur.

## Administration : `/admin`

| Rôle | Droits |
|---|---|
| Administrateur principal | Tout : réglages (logo, couleurs, liens, Wave), messages, utilisateurs, journal |
| Éditeur | Articles, événements, activités, vidéos, histoire, témoignages, photos, textes |
| Gestionnaire des événements | Événements, galeries, photos |

- **Photos** : réduites à 2000 px dans le navigateur avant l'envoi. Supprimer une photo efface aussi le fichier.
- **Articles** : « Brouillon » ou « Publié » ; une date future programme la publication.
- **Vidéos** : coller l'adresse YouTube.
- **Événements** : cocher « Visible sur le site ». Ne saisir que des dates confirmées.
- **Textes** : ligne vide entre les paragraphes, `## ` pour un sous-titre.

## Sécurité

Règles RLS sur toutes les tables, vérification du rôle côté serveur, protection des routes `/admin`, journal des actions. Anti-spam : champ piège, délai minimal, 3 messages par e-mail et 30 au total par heure. La limite de connexion du site est gardée en mémoire du serveur : laisser aussi actives les limites de Supabase Auth.

### Accès administrateur, double sécurité, visites et bannières

- **Lien personnel** : avec `ADMIN_LINK_CODE`, `/admin` répond « introuvable » tant que `/acces/<code>` n'a pas été ouvert sur l'appareil. Ne partagez pas ce lien. Pour le changer : modifiez la variable puis redéployez.
- **Code à 6 chiffres obligatoire** pour tous les comptes (imposé aussi par la base). Activez-le dès la première connexion. Téléphone perdu : supprimez le facteur dans Supabase > Authentication > Users.
- **Supabase** : désactivez « Allow new users to sign up » (Authentication > Sign In / Providers).
- **Visiteurs** (`/admin/visiteurs`) : compteurs anonymes. Ils restent indicatifs : quelqu'un de malveillant peut les gonfler.
- **Bannières et pubs** : haut, accueil ou bas de page, avec dates de début et de fin. Mise à jour visible en une minute environ.
- Base déjà installée avec l'ancien schéma ? Ce fichier décrit une installation neuve.

## Membres et notifications

Exécuter après `schema.sql`, dans l'ordre : `members.sql`, `welcome.sql`, `accounts.sql`, `activity.sql`. Les membres créent leur compte (prénom, nom, e-mail, mot de passe propre à l'application) et reçoivent par e-mail leur identifiant (M0001, M0002…) et un code de confirmation. Variables : `MEMBER_SERVER_KEY` (empreinte SHA-256 dans la table `server_keys`), `SMTP_USER` et `SMTP_PASS` ; sans les deux dernières, les comptes sont activés sans e-mail. Admin > **Notifications** publie un message et l'envoie aux appareils abonnés.

## Tests

```bash
npm run typecheck
npm run build
npm run test:db     # schéma et règles de sécurité sur un PostgreSQL embarqué
```

## Organisation

```
app/(site)/     pages publiques
app/admin/      administration
components/     composants réutilisables
lib/            données, réglages, rubriques de l'administration
supabase/       schema.sql, seed.sql
public/images/  logo et photo d'accueil
```

## Informations à compléter

- [ ] Portrait officiel du Dieuwrine
- [ ] Présentation, biographie, parcours, engagement, vision, message et vidéo du Dieuwrine
- [ ] Vision, objectifs, valeurs, engagement spirituel, service de Serigne Touba
- [ ] Thiant : histoire, signification, objectifs, programme
- [ ] Gamou, Magal, Laylatoul Qadr, Ramadan : activités du Daara
- [ ] Description et image de chaque activité
- [ ] Dates confirmées des événements
- [ ] Photos (dont une vraie photo du Daara pour l'accueil), archives, témoignages validés
- [ ] Vidéos YouTube à publier
- [ ] E-mail, téléphone, carte Google Maps
- [ ] Nom de domaine

### À faire valider par le Daara

- Les courtes définitions générales du Gamou, du Magal, de Laylatoul Qadr et du Ramadan, ainsi que les textes d'accueil et de présentation, ont été rédigés pour ce site.
- La vocalisation arabe de la devise.
- L'autorisation d'utiliser la photo de la Grande Mosquée de Touba (auteur à créditer).

## Langues

Le site est en français. Les textes sont centralisés dans `lib/` et la base, et le champ arabe utilise `dir="rtl"`. L'ajout complet du wolof et de l'arabe demandera des traductions validées et des routes par langue.
