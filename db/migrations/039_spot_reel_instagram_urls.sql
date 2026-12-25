-- Reel ideas: several Instagram inspo links, in order, instead of one. Each idea's saved link
-- becomes its first. Safe to run more than once.
--
-- instagram_url stays, and the app keeps it set to the first link.

alter table photo_spot_reel add column if not exists instagram_urls text[] not null default '{}';

update photo_spot_reel
set instagram_urls = array[instagram_url]
where instagram_url is not null and instagram_urls = '{}';
