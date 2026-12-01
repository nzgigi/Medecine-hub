import { NextRequest, NextResponse } from "next/server";
import { getSessionSub } from "@/lib/server/universityAuth";
import { getUserBySub } from "@/lib/server/userStore";
import { notifyStaff } from "@/lib/server/discordNotify";
import {
  createEncouragement,
  deleteOwnEncouragement,
  listPublicEncouragements,
  sanitizeEncouragement,
} from "@/lib/server/encouragements";

function fail(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function GET(request: NextRequest) {
  const sub = getSessionSub(request);
  if (!sub) return fail("Connexion requise", 401);

  return NextResponse.json({ success: true, encouragements: listPublicEncouragements(sub) });
}

export async function POST(request: NextRequest) {
  const sub = getSessionSub(request);
  if (!sub) return fail("Connexion requise", 401);

  const user = getUserBySub(sub);
  if (!user) return fail("Utilisateur inconnu, reconnecte-toi", 401);

  try {
    const body = (await request.json()) as { message?: unknown; showProfile?: unknown };
    const message = sanitizeEncouragement(body.message);
    const showProfile = body.showProfile === true;
    const id = createEncouragement(sub, message, showProfile);

    await notifyStaff({
      title: "Nouveau message d'encouragement",
      description: message,
      fields: [
        { name: "Auteur", value: user.name },
        { name: "Profil affiché", value: showProfile ? "Oui" : "Non" },
        { name: "Numéro", value: `#${id}` },
      ],
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Erreur serveur", 400);
  }
}

export async function DELETE(request: NextRequest) {
  const sub = getSessionSub(request);
  if (!sub) return fail("Connexion requise", 401);

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id)) return fail("Identifiant invalide", 400);

  if (!deleteOwnEncouragement(sub, id)) return fail("Message introuvable", 404);

  return NextResponse.json({ success: true });
}
