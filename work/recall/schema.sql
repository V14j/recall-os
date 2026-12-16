create table public.episodes (
 id text primary key, service text not null, signal text not null, failed text not null,
 fix text not null, proof text not null, created_at timestamptz default now()
);
alter table public.episodes enable row level security;
revoke all on public.episodes from anon, authenticated;
grant select, insert, update on public.episodes to service_role;
