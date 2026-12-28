import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", start_url: "/membres", scope: "/", lang: "fr",
    name: "Daara Khitmatoul Khadim", short_name: "Daara KK",
    description: "Daara Khitmatoul Khadim, Cité Babou Salam, Rufisque.",
    display: "standalone", background_color: "#ffffff", theme_color: "#0b3556",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Espace membres", url: "/membres" },
      { name: "Événements", url: "/evenements" },
      { name: "Actualités", url: "/actualites" },
      { name: "Soutenir le Daara", url: "/soutenir" },
    ],
  };
}
