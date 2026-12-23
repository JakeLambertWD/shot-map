import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  clearedSessionCookie,
  createSession,
  deleteSession,
  sessionCookie,
  verifyPassword,
} from "../auth";
import { publicProcedure, router } from "../trpc";
import { getDb } from "./spots";

// Accounts are made with scripts/create-user.mts; there's no sign-up page.
export const authRouter = router({
  // Who's signed in, or null.
  me: publicProcedure.query(({ ctx }) => ctx.user),

  login: publicProcedure
    .input(
      z.object({
        username: z.string().trim().toLowerCase().min(1, "Enter your username").max(60),
        password: z.string().min(1, "Enter your password").max(200),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const user = await db
        .selectFrom("app_user")
        .select(["id", "username", "password_hash"])
        .where("username", "=", input.username)
        .executeTakeFirst();

      // Same message either way, so it doesn't reveal which usernames exist.
      if (!user || !(await verifyPassword(input.password, user.password_hash))) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Wrong username or password." });
      }

      const token = await createSession(db, user.id);
      ctx.resHeaders.append("Set-Cookie", sessionCookie(token));
      return { id: user.id, username: user.username };
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    if (ctx.sessionToken) await deleteSession(getDb(), ctx.sessionToken);
    ctx.resHeaders.append("Set-Cookie", clearedSessionCookie());
  }),
});
