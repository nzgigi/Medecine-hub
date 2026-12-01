"use client";

import { useEffect } from "react";
import "@/lib/pwa";

/** Enregistre le service worker (en production seulement : en développement il gênerait les rechargements). */
export default function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Sans service worker, le site fonctionne comme avant.
    });
  }, []);

  return null;
}
