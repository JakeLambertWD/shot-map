-- Spot lists: the Shortlist's table also holds the Today list, so a spot can be on either or
-- both. Existing spots stay on the Shortlist. Safe to run more than once.

alter table photo_spot_up_next add column if not exists list text not null default 'shortlist';

alter table photo_spot_up_next drop constraint if exists photo_spot_up_next_list_check;

alter table photo_spot_up_next add constraint photo_spot_up_next_list_check
  check (list in ('shortlist', 'today'));

-- One row per spot per list, instead of one per spot.
alter table photo_spot_up_next drop constraint if exists photo_spot_up_next_pkey;

alter table photo_spot_up_next add primary key (spot_id, list);

drop index if exists photo_spot_up_next_position_idx;

create index if not exists photo_spot_up_next_list_position_idx
  on photo_spot_up_next (list, position);
