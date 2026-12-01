import { getDb } from "./db";
import { ENCOURAGEMENT_MAX_LENGTH, ENCOURAGEMENT_MIN_LENGTH } from "@/lib/encouragements";

const MAX_PER_DAY = 3;
const PUBLIC_LIMIT = 200;

export interface PublicEncouragement {
  id: number;
  message: string;
  /** null quand l'auteur n'a pas voulu montrer son profil. */
  author: { handle: string; name: string; picture?: string } | null;
  mine: boolean;
}

export interface AdminEncouragement {
  id: number;
  message: string;
  showProfile: boolean;
  userName: string;
  userHandle: string;
  createdAt: string;
}

interface Row {
  id: number;
  user_sub: string;
  message: string;
  show_profile: number;
  created_at: string;
  handle: string;
  name: string;
  picture: string | null;
  avatar_path: string | null;
}

const SELECT_WITH_AUTHOR = `
  SELECT e.id, e.user_sub, e.message, e.show_profile, e.created_at,
         u.handle, u.name, u.picture, u.avatar_path
  FROM encouragements e
  JOIN users u ON u.sub = e.user_sub
  ORDER BY e.id DESC
`;

export function sanitizeEncouragement(value: unknown): string {
  if (typeof value !== "string") throw new Error("Message invalide");

  const message = value.trim().replace(/\s+/g, " ");

  if (message.length < ENCOURAGEMENT_MIN_LENGTH || message.length > ENCOURAGEMENT_MAX_LENGTH) {
    throw new Error(
      `Le message doit contenir entre ${ENCOURAGEMENT_MIN_LENGTH} et ${ENCOURAGEMENT_MAX_LENGTH} caractères`
    );
  }

  // Les messages sont publiés sans relecture : pas de liens (pub, arnaques).
  if (/https?:\/\/|www\.|discord\.gg/i.test(message)) {
    throw new Error("Les liens ne sont pas autorisés");
  }

  return message;
}

export function createEncouragement(sub: string, message: string, showProfile: boolean): number {
  const db = getDb();
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString();

  const recent = db
    .prepare(`SELECT COUNT(*) AS count FROM encouragements WHERE user_sub = ? AND created_at > ?`)
    .get(sub, since) as { count: number };

  if (recent.count >= MAX_PER_DAY) {
    throw new Error(`${MAX_PER_DAY} messages par jour maximum, reviens demain !`);
  }

  const duplicate = db
    .prepare(`SELECT 1 FROM encouragements WHERE lower(message) = lower(?)`)
    .get(message);

  if (duplicate) throw new Error("Ce message existe déjà");

  const result = db
    .prepare(
      `INSERT INTO encouragements (user_sub, message, show_profile, created_at) VALUES (?, ?, ?, ?)`
    )
    .run(sub, message, showProfile ? 1 : 0, new Date().toISOString());

  return Number(result.lastInsertRowid);
}

export function listPublicEncouragements(viewerSub: string): PublicEncouragement[] {
  const rows = getDb()
    .prepare(`${SELECT_WITH_AUTHOR} LIMIT ?`)
    .all(PUBLIC_LIMIT) as unknown as Row[];

  return rows.map((row) => ({
    id: row.id,
    message: row.message,
    author: row.show_profile
      ? {
          handle: row.handle,
          name: row.name,
          picture: row.avatar_path ?? row.picture ?? undefined,
        }
      : null,
    mine: row.user_sub === viewerSub,
  }));
}

/** Réservé à la modération : l'auteur est visible même quand il a choisi l'anonymat. */
export function listAdminEncouragements(): AdminEncouragement[] {
  const rows = getDb().prepare(SELECT_WITH_AUTHOR).all() as unknown as Row[];

  return rows.map((row) => ({
    id: row.id,
    message: row.message,
    showProfile: Boolean(row.show_profile),
    userName: row.name,
    userHandle: row.handle,
    createdAt: row.created_at,
  }));
}

export function deleteOwnEncouragement(sub: string, id: number): boolean {
  const result = getDb()
    .prepare(`DELETE FROM encouragements WHERE id = ? AND user_sub = ?`)
    .run(id, sub);

  return Number(result.changes) > 0;
}

export function deleteEncouragement(id: number): boolean {
  const result = getDb().prepare(`DELETE FROM encouragements WHERE id = ?`).run(id);
  return Number(result.changes) > 0;
}
