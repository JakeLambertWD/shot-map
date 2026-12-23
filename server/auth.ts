import { createHash, randomBytes } from "node:crypto";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth";
import type { Kysely } from "kysely";
import type { DB } from "./db.types";

export { verifyPassword } from "./password";

// The database keeps only a hash of each session token, so its rows can't be used to sign in.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(db: Kysely<DB>, userId: string) {
  const token = randomBytes(32).toString("base64url");
  await db
    .insertInto("app_session")
    .values({
      id: hashToken(token),
      user_id: userId,
      expires_at: new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000),
    })
    .execute();
  return token;
}

// The signed-in user for a session token, or null if it's unknown or expired.
export async function getSessionUser(db: Kysely<DB>, token: string) {
  const user = await db
    .selectFrom("app_session as session")
    .innerJoin("app_user as user", "user.id", "session.user_id")
    .select(["user.id", "user.username"])
    .where("session.id", "=", hashToken(token))
    .where("session.expires_at", ">", new Date())
    .executeTakeFirst();
  return user ?? null;
}

export async function deleteSession(db: Kysely<DB>, token: string) {
  await db.deleteFrom("app_session").where("id", "=", hashToken(token)).execute();
}

export function readSessionToken(request: Request) {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return decodeURIComponent(value.join("="));
  }
  return null;
}

// Secure only in production, so sign-in still works over http://localhost.
export function sessionCookie(token: string, maxAgeSeconds = SESSION_MAX_AGE_SECONDS) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
}

export const clearedSessionCookie = () => sessionCookie("", 0);
