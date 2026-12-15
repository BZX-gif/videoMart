-- Use literal host-prefix checks rather than an escaped regex so behavior is
-- independent of PostgreSQL string/regex escaping settings. The YouTube field
-- is optional, so clear any legacy non-YouTube value before enforcing the rule.
update public.seller_applications
set youtube_url = null
where youtube_url is not null
  and not (
    youtube_url like 'https://youtube.com/%'
    or youtube_url like 'https://www.youtube.com/%'
    or youtube_url like 'https://m.youtube.com/%'
  );

alter table public.seller_applications
  drop constraint if exists seller_applications_youtube_url_check;

alter table public.seller_applications
  add constraint seller_applications_youtube_url_check
  check (
    youtube_url is null
    or (
      char_length(youtube_url) <= 500
      and (
        youtube_url like 'https://youtube.com/%'
        or youtube_url like 'https://www.youtube.com/%'
        or youtube_url like 'https://m.youtube.com/%'
      )
    )
  );
