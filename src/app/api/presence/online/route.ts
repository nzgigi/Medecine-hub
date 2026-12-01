import { NextRequest, NextResponse } from "next/server";
import { getOnlineHandles } from "@/lib/server/presence";
import { getSessionSub } from "@/lib/server/universityAuth";

export const dynamic = "force-dynamic";

/**
 * La route reste publique pour le bot Discord, qui n'a besoin que du nombre.
 * La liste des membres en ligne est réservée aux membres connectés.
 */
export async function GET(request: NextRequest) {
  const handles = getOnlineHandles();

  return NextResponse.json(
    {
      success: true,
      count: handles.length,
      handles: getSessionSub(request) ? handles : [],
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
