import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async headers() {
    return [
      {
        // Le navigateur doit revérifier le service worker à chaque visite pour recevoir ses mises à jour.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Domaine canonique: tout le trafic www est renvoye vers l'apex.
      // Sans ca, Google Identity Services s'initialise avec
      // origin=https://www.medecinehub.fr, qui n'est pas dans les origines
      // JavaScript autorisees du client OAuth -> "Acces bloque : erreur
      // d'autorisation" a la connexion.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.medecinehub.fr" }],
        destination: "https://medecinehub.fr/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
