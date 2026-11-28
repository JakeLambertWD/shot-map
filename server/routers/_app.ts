import { router } from "../trpc";
import { placesRouter } from "./places";
import { carouselsRouter } from "./carousels";
import { creatorShotsRouter } from "./creatorShots";
import { reelsRouter } from "./reels";
import { spotsRouter } from "./spots";
import { trialReelsRouter } from "./trialReels";
import { shortlistRouter } from "./shortlist";
import { upcomingPostsRouter } from "./upcomingPosts";

// Main application router for TRPC stored endpoints
export const appRouter = router({
  places: placesRouter,
  reels: reelsRouter,
  carousels: carouselsRouter,
  creatorShots: creatorShotsRouter,
  spots: spotsRouter,
  trialReels: trialReelsRouter,
  upcomingPosts: upcomingPostsRouter,
  shortlist: shortlistRouter,
});

export type AppRouter = typeof appRouter;
