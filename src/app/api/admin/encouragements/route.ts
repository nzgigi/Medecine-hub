import { NextRequest, NextResponse } from "next/server";
import { getAdminActor, requireAdminRequest } from "@/lib/server/security";
import { logAdminAction } from "@/lib/server/adminLog";
import { deleteEncouragement, listAdminEncouragements } from "@/lib/server/encouragements";

export async function GET(request: NextRequest) {
  const unauthorized = requireAdminRequest(request);
  if (unauthorized) return unauthorized;

  return NextResponse.json({ success: true, encouragements: listAdminEncouragements() });
}

export async function DELETE(request: NextRequest) {
  const unauthorized = requireAdminRequest(request);
  if (unauthorized) return unauthorized;

  const id = Number(request.nextUrl.searchParams.get("id"));

  if (!Number.isInteger(id) || !deleteEncouragement(id)) {
    return NextResponse.json({ success: false, message: "Message introuvable" }, { status: 404 });
  }

  logAdminAction(getAdminActor(request), "Message d'encouragement supprimé", `#${id}`);

  return NextResponse.json({ success: true });
}
