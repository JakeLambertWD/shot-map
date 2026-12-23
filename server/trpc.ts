import { initTRPC, TRPCError } from "@trpc/server";
import { getSessionUser, readSessionToken } from "./auth";
import { db } from "./db";

export async function createContext({ req, resHeaders }: { req: Request; resHeaders: Headers }) {
  const sessionToken = readSessionToken(req);
  const user = db && sessionToken ? await getSessionUser(db, sessionToken) : null;
  return { user, sessionToken, resHeaders };
}

type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Needs someone signed in; `ctx.userId` is whose data to read and change.
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Sign in to continue." });
  }
  return next({ ctx: { ...ctx, user: ctx.user, userId: ctx.user.id } });
});
