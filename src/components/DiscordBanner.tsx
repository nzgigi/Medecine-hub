"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import DiscordIcon from "@/components/DiscordIcon";
import { DISCORD_INVITE_URL } from "@/lib/site";

/** En dessous, afficher "3 membres" dessert plus le serveur que ça ne l'aide : on n'affiche rien. */
const MIN_MEMBERS_TO_SHOW_COUNT = 10;

interface DiscordStats {
  members: number;
  online: number;
}

function useDiscordStats(): DiscordStats | null {
  const [stats, setStats] = useState<DiscordStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/discord/stats")
      .then((response) => response.json())
      .then((result: { success: boolean } & Partial<DiscordStats>) => {
        if (
          !cancelled &&
          result.success &&
          typeof result.members === "number" &&
          typeof result.online === "number" &&
          result.members >= MIN_MEMBERS_TO_SHOW_COUNT
        ) {
          setStats({ members: result.members, online: result.online });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return stats;
}

function OnlineCount({ stats, className = "" }: { stats: DiscordStats; className?: string }) {
  return (
    <p className={`flex items-center gap-2 text-sm font-semibold ${className}`}>
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-discord-green opacity-70 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-discord-green" />
      </span>
      {stats.online} en ligne · {stats.members} membres
    </p>
  );
}

interface DiscordBannerProps {
  variant?: "hero" | "compact";
  /** Variante compacte en colonne (pour un conteneur étroit) plutôt qu'en ligne. */
  stacked?: boolean;
  className?: string;
}

export default function DiscordBanner({
  variant = "hero",
  stacked = false,
  className = "",
}: DiscordBannerProps) {
  const stats = useDiscordStats();

  if (variant === "compact") {
    return (
      <a
        href={DISCORD_INVITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`group relative flex gap-4 overflow-hidden rounded-xl ${
          stacked ? "flex-col items-start p-5" : "flex-wrap items-center"
        } bg-gradient-to-br from-discord-blurple to-discord-blurple-dark ${stacked ? "" : "p-4"} text-white shadow-md shadow-discord-blurple/20 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-lg ${className}`}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-discord-fuchsia/40 blur-2xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-10 left-1/2 h-24 w-24 rounded-full bg-discord-green/25 blur-2xl"
        />

        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-discord-blurple shadow-sm">
          <DiscordIcon className="h-6 w-6" />
        </span>

        <span className="relative min-w-0 flex-1">
          <span className="block font-black leading-tight">Rejoins-nous sur Discord</span>
          <span className="block text-sm text-white/80">
            Une question, une correction à discuter ? La communauté est là.
          </span>
          {stats && <OnlineCount stats={stats} className="mt-1 text-white/90" />}
        </span>

        <span
          className={`relative inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-black text-discord-blurple transition group-hover:bg-white/90 ${
            stacked ? "w-full justify-center" : ""
          }`}
        >
          Rejoindre
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </a>
    );
  }

  return (
    <a
      href={DISCORD_INVITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Rejoindre le serveur Discord de Medecine Hub"
      className={`group relative flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-br from-discord-blurple to-discord-blurple-dark px-4 py-3 text-white shadow-md shadow-discord-blurple/20 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:shadow-lg ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-discord-fuchsia/40 blur-2xl"
      />

      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-discord-blurple shadow-sm">
        <DiscordIcon className="h-5 w-5" />
      </span>

      <span className="relative min-w-0 flex-1">
        <span className="block text-sm font-black leading-tight sm:text-base">
          Rejoins-nous sur Discord
        </span>
        {stats ? (
          <OnlineCount stats={stats} className="mt-0.5 text-white/90" />
        ) : (
          <span className="block text-xs font-semibold text-white/70">Gratuit · un clic suffit</span>
        )}
      </span>

      <span className="relative inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-black text-discord-blurple transition group-hover:bg-white/90">
        <span className="hidden sm:inline">Rejoindre</span>
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}
