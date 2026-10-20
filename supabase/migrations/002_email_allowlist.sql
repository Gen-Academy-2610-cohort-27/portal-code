-- Restrict the shared workspace to the approved Group 27 email roster.
create table public.allowed_members (
  email text primary key,
  name text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.allowed_members enable row level security;

-- RLS intentionally has no authenticated policy for this table. Only trusted
-- service-role operations may inspect or maintain the allowlist directly.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on table
  public.tasks,
  public.decisions,
  public.meetings,
  public.resources,
  public.links,
  public.polls,
  public.team_members
to authenticated, service_role;
grant select, insert, update, delete on table public.allowed_members to service_role;

create or replace function public.is_allowed_member()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from public.allowed_members
    where public.allowed_members.active = true
      and lower(public.allowed_members.email) = lower(auth.jwt() ->> 'email')
  );
$$;

revoke all on function public.is_allowed_member() from public;
grant execute on function public.is_allowed_member() to authenticated, service_role;

insert into public.allowed_members (email, name) values
  ('vishal.gadhia@gmail.com', 'Vishal Gadhia'),
  ('absvaz@gmail.com', 'Abish Vazhayil'),
  ('jsbowenpe@gmail.com', 'James Bowen'),
  ('sabarisathya@gmail.com', 'Sabari Sathya Udayachandran'),
  ('meyers.tiffany@gmail.com', 'Tiffany Meyers'),
  ('nshrimali@salesforce.com', 'Nilesh Shrimali')
on conflict (email) do update
set name = excluded.name;

-- Replace the original authenticated-wide policies with allowlist checks.
do $$
declare
  t text;
begin
  foreach t in array array['tasks', 'decisions', 'meetings', 'resources', 'links', 'polls', 'team_members'] loop
    execute format('drop policy if exists "authenticated members can read %1$s" on public.%1$I', t);
    execute format('drop policy if exists "authenticated members can add %1$s" on public.%1$I', t);
    execute format('drop policy if exists "authenticated members can update %1$s" on public.%1$I', t);
    execute format('drop policy if exists "authenticated members can delete %1$s" on public.%1$I', t);

    execute format(
      'create policy "allowed members can read %1$s" on public.%1$I for select to authenticated using (public.is_allowed_member())',
      t
    );
    execute format(
      'create policy "allowed members can add %1$s" on public.%1$I for insert to authenticated with check (public.is_allowed_member())',
      t
    );
    execute format(
      'create policy "allowed members can update %1$s" on public.%1$I for update to authenticated using (public.is_allowed_member()) with check (public.is_allowed_member())',
      t
    );
    execute format(
      'create policy "allowed members can delete %1$s" on public.%1$I for delete to authenticated using (public.is_allowed_member())',
      t
    );
  end loop;
end $$;

-- Repeat explicitly so either migration can safely establish API schema access.
grant usage on schema public to authenticated, service_role;

-- Supabase's service_role has BYPASSRLS, preserving trusted backend access.
