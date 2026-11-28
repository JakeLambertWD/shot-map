-- Spot lists: whether a spot on Today has been shot, ticked off in the field. Existing spots
-- start unticked. Safe to run more than once.

alter table photo_spot_up_next add column if not exists shot boolean not null default false;
