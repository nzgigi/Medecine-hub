import type { MetadataRoute } from "next";

// Servi sur /manifest.webmanifest. Le navigateur le lit sans envoyer le cookie de connexion :
// la route doit rester publique dans src/proxy.ts, et ne contenir rien de privé.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Medecine Hub",
    short_name: "Medecine Hub",
    description:
      "QCM d'annales de médecine (DFASM1 et DFASM2) classés par matière et par année.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf9f7",
    theme_color: "#ffffff",
    categories: ["education", "medical"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "MedTok", url: "/medtok" },
      { name: "Séance personnalisée", url: "/seance" },
      { name: "Mes erreurs", url: "/erreurs" },
    ],
  };
}
