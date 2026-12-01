"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { promptInstall, useInstallMode } from "@/lib/pwa";

interface PwaInstallButtonProps {
  /** "icon" : bouton rond de la barre du haut sur ordinateur (uniquement quand le navigateur sait installer). */
  variant: "menu" | "footer" | "icon";
  onDone?: () => void;
}

/** Propose d'installer l'application ; ne s'affiche que si l'appareil peut l'installer. */
export default function PwaInstallButton({ variant, onDone }: PwaInstallButtonProps) {
  const mode = useInstallMode();
  const [showIosTip, setShowIosTip] = useState(false);

  if (!mode || (variant === "icon" && mode !== "prompt")) return null;

  const handleClick = async () => {
    if (mode === "ios") {
      setShowIosTip((visible) => !visible);
      return;
    }

    await promptInstall();
    onDone?.();
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Installer l'application"
        title="Installer l'application"
        className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-700 bg-emerald-50 text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
      >
        <Download className="h-5 w-5" />
      </button>
    );
  }

  const className =
    variant === "menu"
      ? "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-[#1d1c18]"
      : "inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-emerald-800 dark:text-stone-400 dark:hover:text-emerald-300";

  return (
    <>
      <button type="button" onClick={handleClick} className={className}>
        <Download className="h-4 w-4" />
        Installer l&apos;application
      </button>

      {showIosTip && (
        <p
          role="note"
          className="rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
        >
          Sur iPhone ou iPad : touche le bouton Partager de Safari, puis « Sur l&apos;écran
          d&apos;accueil ».
        </p>
      )}
    </>
  );
}
