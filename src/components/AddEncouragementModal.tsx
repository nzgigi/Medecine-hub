"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { ENCOURAGEMENT_MAX_LENGTH, ENCOURAGEMENT_MIN_LENGTH } from "@/lib/encouragements";

interface AddEncouragementModalProps {
  onClose: () => void;
  onAdded: (id: number) => void;
}

export default function AddEncouragementModal({ onClose, onAdded }: AddEncouragementModalProps) {
  const [message, setMessage] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = message.trim().length < ENCOURAGEMENT_MIN_LENGTH;

  const submit = async () => {
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/encouragements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, showProfile }),
      });
      const result = (await response.json()) as {
        success: boolean;
        id?: number;
        message?: string;
      };

      if (!result.success || typeof result.id !== "number") {
        setError(result.message || "Impossible d'envoyer ton message.");
        setSubmitting(false);
        return;
      }

      onAdded(result.id);
      onClose();
    } catch {
      setError("Impossible d'envoyer ton message, réessaie plus tard.");
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-encouragement-title"
        className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl dark:border-stone-800 dark:bg-[#1a1917]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p id="add-encouragement-title" className="text-sm font-black text-stone-950 dark:text-white">
              Ajoute ton encouragement
            </p>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              Il sera visible tout de suite par les autres étudiants.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Fermer"
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <textarea
          autoFocus
          aria-label="Ton message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Un petit mot pour donner du courage..."
          rows={3}
          maxLength={ENCOURAGEMENT_MAX_LENGTH}
          className="mt-4 w-full resize-none rounded-lg border border-stone-300 bg-white p-3 text-sm text-stone-950 outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100 dark:border-stone-700 dark:bg-[#151512] dark:text-stone-100 dark:focus:ring-emerald-950/30"
        />
        <p className="mt-1 text-right text-xs text-stone-400">
          {message.length}/{ENCOURAGEMENT_MAX_LENGTH}
        </p>

        <label className="mt-2 flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={showProfile}
            onChange={(event) => setShowProfile(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-emerald-700"
          />
          <span>
            <span className="block text-sm font-bold text-stone-800 dark:text-stone-100">
              Montrer mon profil
            </span>
            <span className="block text-xs text-stone-500 dark:text-stone-400">
              Sinon, les autres étudiants ne sauront pas que c&apos;est toi. L&apos;équipe voit
              toujours l&apos;auteur, pour la modération.
            </span>
          </span>
        </label>

        {error && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting || tooShort}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Publier
          </button>
        </div>
      </div>
    </div>
  );
}
