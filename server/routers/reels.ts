import { MAX_REEL_HOOKS, MAX_REEL_LINKS, REEL_KINDS } from "@/lib/photo-spots";
import { TRPCError } from "@trpc/server";
import { sql } from "kysely";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import {
  assertCanEdit,
  creatorSchema,
  getDb,
  instagramUrlSchema,
  ownedSpotIds,
  photoKind,
} from "./spots";

const reelClipSchema = z.object({
  id: z.string(),
  description: z.string(),
  // The text shown on screen during the clip.
  onScreenText: z.string().nullable(),
  // Camera notes: the move, angle, lens or settings.
  howToFilm: z.string().nullable(),
  durationSeconds: z.number().nullable(),
  position: z.number(),
});

const reelSchema = z.object({
  id: z.string(),
  kind: z.enum(REEL_KINDS),
  title: z.string(),
  // Alternative hooks to try, beside the title (the main hook).
  hooks: z.array(z.string()),
  // Instagram posts to take inspiration from, in order.
  instagramUrls: z.array(z.string()),
  // The Instagram creator the idea came from, e.g. "@someone".
  creator: z.string().nullable(),
  // Needs someone else to film it, because I'm in the shot.
  needsFilmer: z.boolean(),
  position: z.number(),
  clips: z.array(reelClipSchema),
});

// A spot on the Reels page.
const reelSpotSchema = z.object({
  id: z.string(),
  title: z.string(),
  postcode: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  coverImageUrl: z.string().nullable(),
  reelCount: z.number(),
  // The Instagram creators its reel ideas came from, e.g. "@someone", for searching.
  creators: z.array(z.string()),
  // Per type: how many reels, and how many of those need a filmer.
  kinds: z.array(
    z.object({ kind: z.enum(REEL_KINDS), count: z.number(), needsFilmerCount: z.number() }),
  ),
});

export type SpotReel = z.infer<typeof reelSchema>;
export type ReelSpot = z.infer<typeof reelSpotSchema>;
export type SpotReelClip = z.infer<typeof reelClipSchema>;

const titleSchema = z.string().trim().min(1, "Give the reel a name").max(160);
const hookSchema = z.string().trim().min(1, "Write the hook").max(160);
// The same link twice is saved once.
const instagramUrlsSchema = z
  .array(instagramUrlSchema)
  .max(MAX_REEL_LINKS)
  .transform((urls) => [...new Set(urls)]);
// Optional clip notes: blank saves as null.
const clipNoteSchema = z
  .string()
  .trim()
  .max(1000)
  .nullish()
  .transform((value) => value || null);
const clipDetailsSchema = z.object({
  description: z.string().trim().min(1, "Describe the clip").max(1000),
  onScreenText: clipNoteSchema,
  howToFilm: clipNoteSchema,
  durationSeconds: z.number().int().min(1).max(600).nullable(),
});

// The most clips a reel can be created with in one go.
const MAX_NEW_REEL_CLIPS = 30;

// The ids of a user's reel ideas, across all their spots.
function ownedReelIds(userId: string) {
  return getDb()
    .selectFrom("photo_spot_reel")
    .select("photo_spot_reel.id")
    .where("photo_spot_reel.spot_id", "in", ownedSpotIds(userId));
}

function notFound(what: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message: `${what} not found.` });
}

export const reelsRouter = router({
  // Reel ideas for one spot, each with its clips in order. Pass `kinds` to list several reel
  // types together (newest first); otherwise one `kind`, in its saved order.
  list: protectedProcedure
    .input(
      z.object({
        spotId: z.uuid(),
        kind: z.enum(REEL_KINDS).default("bts"),
        kinds: z.array(z.enum(REEL_KINDS)).min(1).optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const kinds = input.kinds ?? [input.kind];
      const isMixed = kinds.length > 1;

      const [reelRows, clipRows] = await Promise.all([
        db
          .selectFrom("photo_spot_reel")
          .select([
            "id",
            "kind",
            "title",
            "hooks",
            "instagram_urls as instagramUrls",
            "creator",
            "needs_filmer as needsFilmer",
            "position",
          ])
          .where("spot_id", "=", input.spotId)
          .where("spot_id", "in", ownedSpotIds(ctx.userId))
          .where("kind", "in", kinds)
          // Positions are per type, so a mixed list goes by when each reel was added, newest
          // first so a new reel sits at the top under the add form.
          .$if(!isMixed, (qb) => qb.orderBy("position").orderBy("created_at"))
          .$if(isMixed, (qb) => qb.orderBy("created_at", "desc"))
          .execute(),
        db
          .selectFrom("photo_spot_reel_clip as c")
          .innerJoin("photo_spot_reel as r", "r.id", "c.reel_id")
          .select([
            "c.id",
            "c.reel_id as reelId",
            "c.description",
            "c.on_screen_text as onScreenText",
            "c.how_to_film as howToFilm",
            "c.duration_seconds as durationSeconds",
            "c.position",
          ])
          .where("r.spot_id", "=", input.spotId)
          .where("r.spot_id", "in", ownedSpotIds(ctx.userId))
          .where("r.kind", "in", kinds)
          .orderBy("c.position")
          .execute(),
      ]);

      const reels = reelRows.map((reel) => ({
        ...reel,
        clips: clipRows.filter((clip) => clip.reelId === reel.id),
      }));

      return z.array(reelSchema).parse(reels);
    }),

  // Every spot with reel ideas, for the Reels page, in its saved order (spots not placed yet
  // first, newest first), with how many reels of each type it has and how many need a filmer. Trial Reels aren't counted,
  // as on the map's Reels filter.
  spots: protectedProcedure.query(async ({ ctx }) => {
    const db = getDb();

    const [spotRows, countRows, creatorRows] = await Promise.all([
      db
        .selectFrom("photo_spot as s")
        .select((eb) => [
          "s.id",
          "s.title",
          "s.postcode",
          "s.latitude",
          "s.longitude",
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
        .where("s.user_id", "=", ctx.userId)
        .where(({ exists, selectFrom }) =>
          exists(
            selectFrom("photo_spot_reel")
              .select("id")
              .whereRef("spot_id", "=", "s.id")
              .where("kind", "!=", "pov"),
          ),
        )
        .orderBy("s.reels_position", (ob) => ob.asc().nullsFirst())
        .orderBy("s.created_at", "desc")
        .execute(),
      db
        .selectFrom("photo_spot_reel")
        .select((eb) => [
          "spot_id as spotId",
          "kind",
          eb.cast<number>(eb.fn.countAll(), "integer").as("count"),
          eb
            .cast<number>(eb.fn.countAll().filterWhere("needs_filmer", "=", true), "integer")
            .as("needsFilmerCount"),
        ])
        .where("kind", "!=", "pov")
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .groupBy(["spot_id", "kind"])
        .execute(),
      db
        .selectFrom("photo_spot_reel")
        .select(["spot_id as spotId", "creator"])
        .distinct()
        .where("kind", "!=", "pov")
        .where("creator", "is not", null)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .execute(),
    ]);

    const spots = spotRows.map((spot) => {
      const rows = countRows.filter((row) => row.spotId === spot.id);
      const kinds = rows.map(({ kind, count, needsFilmerCount }) => ({
        kind,
        count,
        needsFilmerCount,
      }));
      return {
        ...spot,
        kinds,
        reelCount: kinds.reduce((total, { count }) => total + count, 0),
        creators: creatorRows.flatMap((row) =>
          row.spotId === spot.id && row.creator ? [row.creator] : [],
        ),
      };
    });

    return z.array(reelSpotSchema).parse(spots);
  }),

  // Saves the Reels page's order: every spot on it, top first.
  reorderSpots: protectedProcedure
    .input(z.object({ spotIds: z.array(z.uuid()).min(1).max(500) }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();
      // Raw SQL: Kysely has no builder for unnest, and this updates every spot in one query.
      await sql`
        update photo_spot spot
        set reels_position = slots.position - 1
        from unnest(${input.spotIds}::uuid[]) with ordinality as slots(id, position)
        where spot.id = slots.id and spot.user_id = ${ctx.userId}
      `.execute(getDb());
    }),

  create: protectedProcedure
    .input(
      z.object({
        spotId: z.uuid(),
        kind: z.enum(REEL_KINDS).default("bts"),
        title: titleSchema,
        creator: creatorSchema.optional(),
        // The Instagram posts the idea came from.
        instagramUrls: instagramUrlsSchema.default([]),
        needsFilmer: z.boolean().default(false),
        // Alternative hooks and clips can be added along with the reel.
        hooks: z.array(hookSchema).max(MAX_REEL_HOOKS).default([]),
        clips: z.array(clipDetailsSchema).max(MAX_NEW_REEL_CLIPS).default([]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      // The reel and its clips go in together, so a failed clip doesn't leave a half-made reel.
      return getDb()
        .transaction()
        .execute(async (trx) => {
          // New reels go to the end of the list.
          const created = await trx
            .insertInto("photo_spot_reel")
            .columns([
              "spot_id",
              "kind",
              "title",
              "creator",
              "instagram_url",
              "instagram_urls",
              "hooks",
              "needs_filmer",
              "position",
            ])
            .expression((eb) =>
              eb
                .selectFrom("photo_spot as spot")
                .select((eb) => [
                  "spot.id",
                  eb.val(input.kind).as("kind"),
                  eb.val(input.title).as("title"),
                  eb.val(input.creator ?? null).as("creator"),
                  eb.val(input.instagramUrls[0] ?? null).as("instagram_url"),
                  sql<string[]>`${input.instagramUrls}::text[]`.as("instagram_urls"),
                  sql<string[]>`${input.hooks}::text[]`.as("hooks"),
                  sql<boolean>`${input.needsFilmer}::boolean`.as("needs_filmer"),
                  eb.fn
                    .coalesce(
                      eb
                        .selectFrom("photo_spot_reel")
                        .select((eb) => eb(eb.fn.max("position"), "+", 1).as("next"))
                        .whereRef("spot_id", "=", "spot.id")
                        .where("kind", "=", input.kind),
                      eb.lit(0),
                    )
                    .as("position"),
                ])
                .where("spot.id", "=", input.spotId)
                .where("spot.user_id", "=", ctx.userId),
            )
            .returning("id")
            .executeTakeFirst();

          if (!created) notFound("Spot");

          if (input.clips.length > 0) {
            await trx
              .insertInto("photo_spot_reel_clip")
              .values(
                input.clips.map((clip, index) => ({
                  reel_id: created.id,
                  description: clip.description,
                  on_screen_text: clip.onScreenText,
                  how_to_film: clip.howToFilm,
                  duration_seconds: clip.durationSeconds,
                  position: index,
                })),
              )
              .execute();
          }

          return { id: created.id };
        });
    }),

  // Changes a reel's type, e.g. from Educational to BTS; it goes to the end of that type's list.
  setKind: protectedProcedure
    .input(z.object({ id: z.uuid(), kind: z.enum(REEL_KINDS) }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel as reel")
        .set((eb) => ({
          kind: input.kind,
          position: eb.fn.coalesce(
            eb
              .selectFrom("photo_spot_reel as other")
              .select((eb) => eb(eb.fn.max("other.position"), "+", 1).as("next"))
              .whereRef("other.spot_id", "=", "reel.spot_id")
              .where("other.kind", "=", input.kind),
            eb.lit(0),
          ),
        }))
        .where("reel.id", "=", input.id)
        .where("reel.spot_id", "in", ownedSpotIds(ctx.userId))
        .returning("reel.id")
        .executeTakeFirst();
      if (!updated) notFound("Reel");
    }),

  rename: protectedProcedure
    .input(z.object({ id: z.uuid(), title: titleSchema }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel")
        .set({ title: input.title })
        .where("id", "=", input.id)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!updated) notFound("Reel");
    }),

  setNeedsFilmer: protectedProcedure
    .input(z.object({ id: z.uuid(), needsFilmer: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel")
        .set({ needs_filmer: input.needsFilmer })
        .where("id", "=", input.id)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!updated) notFound("Reel");
    }),

  // Saves the reel's alternative hooks, in order, replacing the ones saved before.
  setHooks: protectedProcedure
    .input(z.object({ id: z.uuid(), hooks: z.array(hookSchema).max(MAX_REEL_HOOKS) }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel")
        .set({ hooks: input.hooks })
        .where("id", "=", input.id)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!updated) notFound("Reel");
    }),

  // An empty creator removes it.
  setCreator: protectedProcedure
    .input(z.object({ id: z.uuid(), creator: creatorSchema }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel")
        .set({ creator: input.creator })
        .where("id", "=", input.id)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!updated) notFound("Reel");
    }),

  // Saves the reel's Instagram links, in order, replacing the ones saved before. The older
  // single-link column keeps the first.
  setInstagramUrls: protectedProcedure
    .input(z.object({ id: z.uuid(), instagramUrls: instagramUrlsSchema }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel")
        .set({
          instagram_url: input.instagramUrls[0] ?? null,
          instagram_urls: input.instagramUrls,
        })
        .where("id", "=", input.id)
        .where("spot_id", "in", ownedSpotIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!updated) notFound("Reel");
    }),

  delete: protectedProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    assertCanEdit();

    // Clips are removed by "on delete cascade".
    const deleted = await getDb()
      .deleteFrom("photo_spot_reel")
      .where("id", "=", input.id)
      .where("spot_id", "in", ownedSpotIds(ctx.userId))
      .returning("id")
      .executeTakeFirst();
    if (!deleted) notFound("Reel");
  }),

  addClip: protectedProcedure
    .input(clipDetailsSchema.extend({ reelId: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const created = await getDb()
        .insertInto("photo_spot_reel_clip")
        .columns([
          "reel_id",
          "description",
          "on_screen_text",
          "how_to_film",
          "duration_seconds",
          "position",
        ])
        .expression((eb) =>
          eb
            .selectFrom("photo_spot_reel as reel")
            .select((eb) => [
              "reel.id",
              eb.val(input.description).as("description"),
              eb.val(input.onScreenText).as("on_screen_text"),
              eb.val(input.howToFilm).as("how_to_film"),
              eb.val(input.durationSeconds).as("duration_seconds"),
              eb.fn
                .coalesce(
                  eb
                    .selectFrom("photo_spot_reel_clip")
                    .select((eb) => eb(eb.fn.max("position"), "+", 1).as("next"))
                    .whereRef("reel_id", "=", "reel.id"),
                  eb.lit(0),
                )
                .as("position"),
            ])
            .where("reel.id", "=", input.reelId)
            .where("reel.spot_id", "in", ownedSpotIds(ctx.userId)),
        )
        .returning("id")
        .executeTakeFirst();
      if (!created) notFound("Reel");
    }),

  updateClip: protectedProcedure
    .input(clipDetailsSchema.extend({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const updated = await getDb()
        .updateTable("photo_spot_reel_clip")
        .set({
          description: input.description,
          on_screen_text: input.onScreenText,
          how_to_film: input.howToFilm,
          duration_seconds: input.durationSeconds,
        })
        .where("id", "=", input.id)
        .where("reel_id", "in", ownedReelIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!updated) notFound("Clip");
    }),

  deleteClip: protectedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      assertCanEdit();

      const deleted = await getDb()
        .deleteFrom("photo_spot_reel_clip")
        .where("id", "=", input.id)
        .where("reel_id", "in", ownedReelIds(ctx.userId))
        .returning("id")
        .executeTakeFirst();
      if (!deleted) notFound("Clip");
    }),
});
