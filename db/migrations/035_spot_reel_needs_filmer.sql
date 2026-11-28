-- Reel ideas: whether filming it needs someone else behind the camera, because I'm in the shot.
-- Existing ideas start without. Safe to run more than once.

alter table photo_spot_reel add column if not exists needs_filmer boolean not null default false;
