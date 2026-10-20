-- Shared links added after the initial Group 27 schema was deployed.
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(label) between 1 and 120),
  url text not null check (url ~* '^https://'),
  created_at timestamptz not null default now()
);

alter table public.links enable row level security;
grant select, insert, update, delete on table public.links to authenticated, service_role;

drop policy if exists "allowed members can read links" on public.links;
drop policy if exists "allowed members can add links" on public.links;
drop policy if exists "allowed members can update links" on public.links;
drop policy if exists "allowed members can delete links" on public.links;

create policy "allowed members can read links" on public.links for select to authenticated using (public.is_allowed_member());
create policy "allowed members can add links" on public.links for insert to authenticated with check (public.is_allowed_member());
create policy "allowed members can update links" on public.links for update to authenticated using (public.is_allowed_member()) with check (public.is_allowed_member());
create policy "allowed members can delete links" on public.links for delete to authenticated using (public.is_allowed_member());

insert into public.links (label, url)
select 'Gen Academy', 'https://thegenacademy.com/'
where not exists (select 1 from public.links where url = 'https://thegenacademy.com/');

insert into public.links (label, url)
select 'Mastering AI Agents course', 'https://maven.com/aishwarya-srinivasan/mastering-ai-agents'
where not exists (select 1 from public.links where url = 'https://maven.com/aishwarya-srinivasan/mastering-ai-agents');