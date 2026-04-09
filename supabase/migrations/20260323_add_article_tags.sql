alter table public.articles
  add column if not exists tags jsonb not null default '[]'::jsonb;
