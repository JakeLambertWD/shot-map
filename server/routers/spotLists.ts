import { REEL_KINDS, SHORTLIST_CONTENT, SPOT_LISTS } from "@/lib/photo-spots";
import { TRPCError } from "@trpc/server";
import { sql } from "kysely";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { assertCanEdit, getDb, ownedSpotIds, photoKind } from "./spots";

const listSpotSchema = z.object({
  id: z.string(),
  title: z.string(),
  postcode: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  // Weather the spot suits, as on the map.
  tags: z.array(z.string()),
  coverImageUrl: z.string().nullable(),
  // What the spot is being shot for: a reel, a carousel, or both.
  content: z.enum(SHORTLIST_CONTENT),
  // Ticked off as shot, on Today.
  shot: z.boolean(),
  // Per type: how many reel ideas it has, and how many of those need a filmer. Trial Reels aren't
  // counted, as on the Reels page.
  reelKinds: z.array(
    z.object({ kind: z.enum(REEL_KINDS), count: z.number(), needsFilmerCount: z.number() }),
  ),
  // How many of its reels need someone else to film them, across every type.
  needsFilmerCount: z.number(),
});

export type ListSpot = z.infer<typeof listSpotSchema>;

const listInput = z.object({ list: z.enum(SPOT_LISTS) });
const spotInput = listInput.extend({ spotId: z.uuid() });

// Spot lists (Today and the Shortlist): spots to shoot, in the order they'll be shot. Both live in
// one table, told apart by `list`.
export const spotListsRouter = router({
  list: protectedProcedure.input(listInput).query(async ({ ctx, input }) => {
    const db = getDb();
    const spotRows = db
      .selectFrom("photo_spot_up_next as u")
      .innerJoin("photo_spot as s", "s.id", "u.spot_id")
      .select((eb) => [
        "s.id",
        "s.title",
        "s.postcode",
        "s.latitude",
        "s.longitude",
        "s.tags",
        "u.content",
        "u.shot",
        // The spot's first Showcase photo, as on the map.
        eb
          .selectFrom("photo_spot_image")
          .select("image_url")
          .whereRef("spot_id", "=", "s.id")
          .where((eb) => eb(photoKind(eb), "=", "showcase"))
          .orderBy("position")
          .limit(1)
          .as("coverImageUrl"),
      ])
      .where("u.list", "=", input.list)
      .where("s.user_id", "=", ctx.userId)
      .orderBy("u.position")
      .orderBy("u.created_at")
      .execute();
    const reelKindRows = db
      .selectFrom("photo_spot_reel as r")
      .innerJoin("photo_spot_up_next as u", "u.spot_id", "r.spot_id")
      .select((eb) => [
        "r.spot_id as spotId",
        "r.kind",
        eb.cast<number>(eb.fn.countAll(), "integer").as("count"),
        eb
          .cast<number>(eb.fn.countAll().filterWhere("r.needs_filmer", "=", true), "integer")
          .as("needsFilmerCount"),
      ])
      .where("u.list", "=", input.list)
      .where("u.spot_id", "in", ownedSpotIds(ctx.userId))
      .where("r.kind", "!=", "pov")
      .groupBy(["r.spot_id", "r.kind"])
      .execute();

    const [rows, kindRows] = await Promise.all([spotRows, reelKindRows]);
    const spots = rows.map((spot) => {
      const spotKindRows = kindRows.filter((row) => row.spotId === spot.id);
      return {
        ...spot,
        reelKinds: spotKindRows.map(({ kind, count, needsFilmerCount }) => ({
          kind,
          count,
          needsFilmerCount,
        })),
        needsFilmerCount: spotKindRows.reduce((total, row) => total + row.needsFilmerCount, 0),
      };
    });

    return z.array(listSpotSchema).parse(spots);
  }),

  // Adds the spot, shot for a reel, a carousel or both. On the Shortlist it joins the top, one above
  // the current first spot (positions can go below zero until the list is next reordered). On
  // Today it joins the bottom, so spots stay in the order they were added. Adding it twice does
  // nothing.
  add: protectedProcedure
    .input(spotInput.extend({ content: z.enum(SHORTLIST_CONTENT) }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();
      const db = getDb();
      const addsToBottom = input.list === "today";

      const added = await db
        .insertInto("photo_spot_up_next")
        .columns(["spot_id", "list", "position", "content"])
        .expression((eb) =>
          eb
            .selectFrom("photo_spot as spot")
            .select((eb) => [
              "spot.id",
              eb.val(input.list).as("list"),
              eb(
                eb.fn.coalesce(
                  eb
                    .selectFrom("photo_spot_up_next")
                    .select((eb) =>
                      (addsToBottom ? eb.fn.max("position") : eb.fn.min("position")).as("edge"),
                    )
                    .where("list", "=", input.list)
                    .where("spot_id", "in", ownedSpotIds(ctx.userId)),
                  eb.lit(addsToBottom ? -1 : 1),
                ),
                addsToBottom ? "+" : "-",
                1,
              ).as("position"),
              eb.val(input.content).as("content"),
            ])
            .where("spot.id", "=", input.spotId)
            .where("spot.user_id", "=", ctx.userId),
        )
        .onConflict((oc) => oc.columns(["spot_id", "list"]).doNothing())
        .returning("spot_id")
        .executeTakeFirst();

      if (!added) {
        const spot = await db
          .selectFrom("photo_spot")
          .select("id")
          .where("id", "=", input.spotId)
          .where("user_id", "=", ctx.userId)
          .executeTakeFirst();
        if (!spot) throw new TRPCError({ code: "NOT_FOUND", message: "Spot not found." });
      }
    }),

  remove: protectedProcedure.input(spotInput).mutation(async ({ ctx, input }) => {
    assertCanEdit();
    await getDb()
      .deleteFrom("photo_spot_up_next")
      .where("spot_id", "=", input.spotId)
      .where("spot_id", "in", ownedSpotIds(ctx.userId))
      .where("list", "=", input.list)
      .execute();
  }),

  // Takes every spot off the list.
  clear: protectedProcedure.input(listInput).mutation(async ({ ctx, input }) => {
    assertCanEdit();
    await getDb()
      .deleteFrom("photo_spot_up_next")
      .where("list", "=", input.list)
      .where("spot_id", "in", ownedSpotIds(ctx.userId))
      .execute();
  }),

  setContent: protectedProcedure
    .input(spotInput.extend({ content: z.enum(SHORTLIST_CONTENT) }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();
      await getDb()
        .updateTable("photo_spot_up_next")
        .set({ content: input.content })
        .where("spot_id", "=", input.spotId)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .where("list", "=", input.list)
        .execute();
    }),

  setShot: protectedProcedure
    .input(spotInput.extend({ shot: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();
      await getDb()
        .updateTable("photo_spot_up_next")
        .set({ shot: input.shot })
        .where("spot_id", "=", input.spotId)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .where("list", "=", input.list)
        .execute();
    }),

  // Saves the list's order: every spot on it, top first.
  reorder: protectedProcedure
    .input(listInput.extend({ spotIds: z.array(z.uuid()).min(1).max(500) }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();
      // Raw SQL: Kysely has no builder for unnest, and this updates every row in one query.
      await sql`
        update photo_spot_up_next entry
        set position = slots.position - 1
        from unnest(${input.spotIds}::uuid[]) with ordinality as slots(id, position)
        where entry.spot_id = slots.id and entry.list = ${input.list}
          and entry.spot_id in (select id from photo_spot where user_id = ${ctx.userId})
      `.execute(getDb());
    }),
});
