"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HeartPulse, Trash2 } from "lucide-react";
import { useDialogs } from "@/components/DialogProvider";
import type { AdminEncouragement } from "@/lib/server/encouragements";

interface AdminEncouragementsPanelProps {
  getAdminHeaders: (extraHeaders?: HeadersInit) => HeadersInit;
  onStatus: (message: string) => void;
}

export default function AdminEncouragementsPanel({
  getAdminHeaders,
  onStatus,
}: AdminEncouragementsPanelProps) {
  const router = useRouter();
  const { dangerConfirm } = useDialogs();
  const [items, setItems] = useState<AdminEncouragement[] | null>(null);

  const handleUnauthorized = () => {
    localStorage.removeItem("admin_token");
    router.push("/admin/login");
  };

  useEffect(() => {
    fetch("/api/admin/encouragements", { headers: getAdminHeaders() })
      .then(async (response) => {
        if (response.status === 401) {
          handleUnauthorized();
          return;
        }
        const result = (await response.json()) as {
          success: boolean;
          encouragements?: AdminEncouragement[];
        };
        if (result.success) setItems(result.encouragements ?? []);
      })
      .catch((error) => console.error("Erreur chargement des encouragements:", error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (item: AdminEncouragement) => {
    const confirmed = await dangerConfirm(
      `Supprimer definitivement ce message de ${item.userName} ?`,
      { detail: item.message }
    );
    if (!confirmed) return;

    const response = await fetch(`/api/admin/encouragements?id=${item.id}`, {
      method: "DELETE",
      headers: getAdminHeaders(),
    });

    if (response.status === 401) {
      handleUnauthorized();
      return;
    }

    if (response.ok) {
      setItems((current) => current?.filter((entry) => entry.id !== item.id) ?? null);
      onStatus("Message supprimé");
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-[#1d1c18]">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          <HeartPulse className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-black">Messages d&apos;encouragement</h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Ajoutés par les étudiants et publiés sans relecture.
          </p>
        </div>
      </div>

      {items === null ? (
        <p className="text-sm text-stone-500 dark:text-stone-400">Chargement...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Aucun message ajouté pour le moment.
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-[#151512]"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-stone-800 dark:text-stone-100">
                  {item.message}
                </p>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {item.userName} (@{item.userHandle}) ·{" "}
                  {item.showProfile ? "profil affiché" : "anonyme"} ·{" "}
                  {new Date(item.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => remove(item)}
                className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                title="Supprimer le message"
                aria-label="Supprimer le message"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
