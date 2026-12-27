import type { Role } from "./auth";
import { PHOTO_CATEGORIES, VIDEO_CATEGORIES } from "./content";

export type Field = {
  name: string; label: string;
  type: "text" | "textarea" | "date" | "time" | "datetime" | "number" | "select" | "checkbox" | "image" | "url" | "relation" | "slug";
  required?: boolean; options?: [string, string][]; table?: string; help?: string; default?: string | number | boolean;
};
export type Resource = { table: string; label: string; roles: Role[]; title: string; order: [string, boolean]; fields: Field[] };

const EDIT: Role[] = ["admin", "editor"];
const ALL: Role[] = ["admin", "editor", "events"];
const title: Field = { name: "title", label: "Titre", type: "text", required: true };
const slug: Field = { name: "slug", label: "Adresse de la page", type: "slug", help: "Laisser vide : créée à partir du titre." };
const gallery: Field = { name: "gallery_id", label: "Galerie associée", type: "relation", table: "galleries" };
const videos: Field = { name: "video_urls", label: "Vidéos YouTube", type: "textarea", help: "Une adresse https://… par ligne." };
const published: Field = { name: "is_published", label: "Visible sur le site", type: "checkbox", default: true };
const position: Field = { name: "position", label: "Ordre d'affichage", type: "number", default: 0 };
const image = (name: string, label: string): Field => ({ name, label, type: "image" });

export const RESOURCES: Record<string, Resource> = {
  articles: { table: "articles", label: "Articles", roles: EDIT, title: "title", order: ["published_at", false], fields: [
    title, slug,
    { name: "category_id", label: "Catégorie", type: "relation", table: "categories" },
    { name: "author", label: "Auteur", type: "text" },
    { name: "excerpt", label: "Résumé", type: "textarea" },
    { name: "content", label: "Article complet", type: "textarea", help: "Ligne vide entre les paragraphes. « ## » au début pour un sous-titre." },
    image("cover_url", "Image principale"), gallery, videos,
    { name: "status", label: "État", type: "select", options: [["draft", "Brouillon"], ["published", "Publié"]], default: "draft" },
    { name: "published_at", label: "Date de publication (heure de Dakar)", type: "datetime", help: "Une date future programme la publication." },
  ] },
  evenements: { table: "events", label: "Événements", roles: ALL, title: "title", order: ["event_date", false], fields: [
    title, slug,
    { name: "kind", label: "Type", type: "select", default: "autre", options: [["thiant", "Thiant annuel"], ["gamou", "Gamou"], ["magal", "Magal de Touba"], ["laylatoul-qadr", "Laylatoul Qadr"], ["ramadan", "Ramadan"], ["autre", "Autre activité religieuse"]] },
    { name: "event_date", label: "Date confirmée", type: "date", help: "Laisser vide tant que la date n'est pas confirmée." },
    { name: "start_time", label: "Heure", type: "time" },
    { name: "location", label: "Lieu", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "program", label: "Programme", type: "textarea" },
    image("poster_url", "Affiche"), gallery, videos, { ...published, default: false },
  ] },
  activites: { table: "activities", label: "Activités", roles: EDIT, title: "title", order: ["position", true], fields: [
    title, slug, { name: "description", label: "Description", type: "textarea" }, image("image_url", "Image"), gallery, videos, position, published,
  ] },
  galeries: { table: "galleries", label: "Galeries", roles: ALL, title: "title", order: ["created_at", false], fields: [
    title, slug, { name: "description", label: "Description", type: "textarea" }, published,
  ] },
  videos: { table: "video_contents", label: "Chaîne TV", roles: EDIT, title: "title", order: ["published_at", false], fields: [
    { name: "youtube_url", label: "Adresse YouTube", type: "url", required: true, help: "Collez le lien de la vidéo." },
    title,
    { name: "category", label: "Rubrique", type: "select", options: VIDEO_CATEGORIES, default: "emissions" },
    { name: "description", label: "Description", type: "textarea" },
    image("thumbnail_url", "Miniature (facultative)"),
    { name: "featured", label: "Vidéo à la une", type: "checkbox" }, published,
  ] },
  chronologie: { table: "historical_milestones", label: "Chronologie", roles: EDIT, title: "title", order: ["position", true], fields: [
    { name: "period", label: "Date ou période", type: "text", required: true }, title,
    { name: "description", label: "Description", type: "textarea" }, position, published,
  ] },
  temoignages: { table: "testimonials", label: "Témoignages", roles: EDIT, title: "author", order: ["author", true], fields: [
    { name: "author", label: "Auteur", type: "text", required: true },
    { name: "content", label: "Témoignage", type: "textarea", required: true },
    { ...published, label: "Témoignage validé et visible", default: false },
  ] },
  bannieres: { table: "banners", label: "Bannières et pubs", roles: EDIT, title: "title", order: ["position", true], fields: [
    title,
    { name: "body", label: "Texte (facultatif)", type: "textarea" },
    image("image_url", "Affiche ou image"),
    { name: "link_url", label: "Lien au clic (facultatif)", type: "text", help: "https://… ou une page du site, par exemple /evenements" },
    { name: "placement", label: "Emplacement", type: "select", default: "accueil", options: [["haut", "En haut de toutes les pages"], ["accueil", "Page d'accueil"], ["bas", "En bas de toutes les pages"]] },
    { name: "starts_on", label: "Afficher à partir du (facultatif)", type: "date" },
    { name: "ends_on", label: "Retirer après le (facultatif)", type: "date" },
    position, published,
  ] },
  categories: { table: "categories", label: "Catégories", roles: EDIT, title: "name", order: ["position", true], fields: [
    { name: "name", label: "Nom", type: "text", required: true }, slug, position,
  ] },
  photos: { table: "media", label: "Photos", roles: ALL, title: "caption", order: ["created_at", false], fields: [
    image("url", "Image"),
    { name: "caption", label: "Légende", type: "text" },
    { name: "category", label: "Classement", type: "select", options: PHOTO_CATEGORIES, default: "activites" },
    { name: "year", label: "Année", type: "number" }, gallery, published,
  ] },
};
