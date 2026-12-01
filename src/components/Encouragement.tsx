"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lora } from "next/font/google";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import AddEncouragementModal from "@/components/AddEncouragementModal";
import { useDialogs } from "@/components/DialogProvider";
import { ENCOURAGEMENTS } from "@/lib/encouragements";
import type { PublicEncouragement } from "@/lib/server/encouragements";

const quoteFont = Lora({ subsets: ["latin"], style: ["italic"] });

type Item = Omit<PublicEncouragement, "id"> & { id: number | null };

const BUILT_IN: Item[] = ENCOURAGEMENTS.map((message) => ({
  id: null,
  message,
  author: null,
  mine: false,
}));

function randomItem(items: Item[]) {
  return items[Math.floor(Math.random() * items.length)];
}

async function fetchCommunity(): Promise<PublicEncouragement[] | null> {
  try {
    const response = await fetch("/api/encouragements");
    const result = (await response.json()) as {
      success: boolean;
      encouragements?: PublicEncouragement[];
    };
    return result.success ? (result.encouragements ?? []) : null;
  } catch {
    // Les messages de base restent affichés.
    return null;
  }
}

/**
 * Le message de départ est tiré au hasard : à n'afficher qu'après le chargement côté client,
 * sinon le rendu serveur et le navigateur ne seraient pas d'accord.
 */
export default function Encouragement({ className = "" }: { className?: string }) {
  const { dangerConfirm } = useDialogs();
  const [community, setCommunity] = useState<PublicEncouragement[]>([]);
  const [current, setCurrent] = useState<Item>(() => randomItem(BUILT_IN));
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchCommunity().then((items) => {
      if (!cancelled && items) setCommunity(items);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  function showAnother() {
    const others = [...BUILT_IN, ...community].filter((item) => item.message !== current.message);
    setCurrent(randomItem(others));
  }

  async function handleAdded(id: number) {
    const items = await fetchCommunity();
    if (!items) return;

    setCommunity(items);
    const added = items.find((item) => item.id === id);
    if (added) setCurrent(added);
  }

  async function remove(id: number) {
    const confirmed = await dangerConfirm("Retirer ton message ?", { detail: current.message });
    if (!confirmed) return;

    const response = await fetch(`/api/encouragements?id=${id}`, { method: "DELETE" });
    if (!response.ok) return;

    setCommunity((items) => items.filter((item) => item.id !== id));
    setCurrent(randomItem(BUILT_IN));
  }

  const { id, author, mine } = current;

  return (
    <figure
      className={`relative overflow-hidden rounded-xl border border-stone-200 bg-[#fbf8f1] px-5 pb-3 pt-5 text-center dark:border-stone-800 dark:bg-[#1d1c18] ${className}`}
    >
      {/* Grands guillemets en filigrane */}
      <span
        aria-hidden
        className={`${quoteFont.className} pointer-events-none absolute left-3 top-0 select-none text-7xl leading-none text-emerald-800/20 dark:text-emerald-300/20`}
      >
        &ldquo;
      </span>
      <span
        aria-hidden
        className={`${quoteFont.className} pointer-events-none absolute -bottom-6 right-3 select-none text-7xl leading-none text-emerald-800/20 dark:text-emerald-300/20`}
      >
        &rdquo;
      </span>

      <div aria-live="polite" className="relative mx-auto max-w-2xl px-5">
        <blockquote
          className={`${quoteFont.className} text-balance break-words text-lg leading-relaxed text-stone-800 dark:text-stone-100 sm:text-xl`}
        >
          <p>{current.message}</p>
        </blockquote>

        <figcaption
          className={`${quoteFont.className} mt-2 flex items-center justify-center gap-2 text-sm text-stone-500 dark:text-stone-400`}
        >
          <span aria-hidden className="h-px w-6 bg-current opacity-50" />
          {author ? (
            <Link
              href={`/profil/${author.handle}`}
              className="inline-flex items-center gap-1.5 text-emerald-800 hover:underline dark:text-emerald-300"
            >
              {author.picture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={author.picture}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full object-cover"
                />
              )}
              {author.name}
            </Link>
          ) : (
            <span>{id === null ? "Medecine Hub" : "Anonyme"}</span>
          )}
          <span aria-hidden className="h-px w-6 bg-current opacity-50" />
        </figcaption>
      </div>

      <div className="relative mt-2 flex items-center justify-center gap-1">
        <button
          type="button"
          onClick={showAnother}
          aria-label="Afficher un autre message"
          title="Un autre message"
          className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-stone-200/60 hover:text-emerald-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-emerald-300"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-stone-200/60 dark:text-emerald-300 dark:hover:bg-stone-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Ajoute le tien
        </button>
        {mine && id !== null && (
          <button
            type="button"
            onClick={() => remove(id)}
            aria-label="Retirer mon message"
            title="Retirer mon message"
            className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {adding && <AddEncouragementModal onClose={() => setAdding(false)} onAdded={handleAdded} />}
    </figure>
  );
}
