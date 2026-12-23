-- Sign-in: each person has their own spots, creator shot library, trial reel library and upcoming
-- posts. Everything else (photos, carousels, reels, clips, lists) belongs to a spot, so it follows
-- the spot's owner. Safe to run more than once.
--
-- Existing rows have no owner until claimed: create your account with
-- `node scripts/create-user.mts <username> --claim-existing`, which gives them all to you.
-- Rows without an owner are hidden from everyone.

create table if not exists app_user (
  id uuid primary key default gen_random_uuid(),
  -- Stored lowercase; it's what you type to sign in.
  username text not null unique,
  -- scrypt, as "salt:hash" in hex.
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists app_session (
  -- SHA-256 of the token in the browser's cookie, so a leaked table can't be used to sign in.
  id text primary key,
  user_id uuid not null references app_user (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists app_session_user_idx on app_session (user_id);

alter table photo_spot add column if not exists user_id uuid references app_user (id) on delete cascade;
alter table creator_shot add column if not exists user_id uuid references app_user (id) on delete cascade;
alter table trial_reel add column if not exists user_id uuid references app_user (id) on delete cascade;
alter table upcoming_post add column if not exists user_id uuid references app_user (id) on delete cascade;

create index if not exists photo_spot_user_idx on photo_spot (user_id, created_at desc);
create index if not exists creator_shot_user_idx on creator_shot (user_id, created_at desc);
create index if not exists trial_reel_user_idx on trial_reel (user_id, created_at desc);
create index if not exists upcoming_post_user_idx on upcoming_post (user_id, position);

-- Two people can save the same Instagram link to their own trial reel library.
alter table trial_reel drop constraint if exists trial_reel_instagram_url_key;
create unique index if not exists trial_reel_user_instagram_url_key
  on trial_reel (user_id, instagram_url);
