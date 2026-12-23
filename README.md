# ShotMap

My photo spots around London on a map: planning shoots, reel ideas, creator shots and trial reels.

Split out of the photography portfolio, where it lived at `/maps`. It shares the portfolio's Neon
database and Vercel Blob store, so all spots, photos and reels carry over as they are.

## Setup

```bash
pnpm install
pnpm dev
```

`.env.local` needs:

- `DATABASE_URL`: the Neon database (the same one the portfolio uses)
- `BLOB_STORE_ID` and `BLOB_READ_WRITE_TOKEN`: the Vercel Blob store for spot photos

## Accounts

Everyone signs in at `/login`, and sees only their own spots, reels, creator shots, trial reels
and posts. There's no sign-up page: make each account with a script, which asks for the
password.

```bash
# Your account, once: takes every spot saved before sign-in existed
node --env-file=.env.local scripts/create-user.mts jake --claim-existing

# A friend's account, which starts empty
node --env-file=.env.local scripts/create-user.mts sam

# A new password (also signs that account out everywhere)
node --env-file=.env.local scripts/create-user.mts sam --reset-password
```

`proxy.ts` sends anyone without a session cookie to `/login`. The real check is in tRPC's
`protectedProcedure` (`server/trpc.ts`): every query is scoped to `ctx.userId`. Spots, creator
shots, trial reels and upcoming posts have a `user_id`; everything else belongs to a spot or a
post, so it follows that owner. New queries must keep to the signed-in user's rows, e.g. with
`ownedSpotIds` or `assertOwnsSpot` from `server/routers/spots.ts`.

## Database

The spot tables already exist in Neon. New migrations go in `db/migrations` here. Each one is
safe to run more than once. Run them in the Neon SQL editor, then `pnpm db:types` to refresh
`server/db.types.ts`.

## Upcoming Post videos

Videos must be MP4s under 8 MB, so the Blob store's monthly data transfer lasts. Compress them
first (needs `brew install ffmpeg`):

```bash
scripts/compress-videos.sh ~/Desktop/reel-clips
```

This writes 720p MP4s, plus a poster frame for each, to `~/Desktop/reel-clips/compressed`.

See `docs/photo-spots-map.md` for how the map, spot pages and API fit together.
