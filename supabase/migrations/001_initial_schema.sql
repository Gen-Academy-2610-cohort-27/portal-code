-- Group 27 project hub schema. Run in the Supabase SQL editor.
create extension if not exists pgcrypto;

create table public.tasks (
  id uuid primary key default gen_random_uuid(), title text not null check (char_length(title) between 1 and 200), description text not null default '',
  status text not null default 'Backlog' check (status in ('Backlog','Ready','In Progress','Blocked','Review','Done')),
  owner text not null default 'Unassigned', due_date date not null default current_date,
  priority text not null default 'Medium' check (priority in ('Low','Medium','High')), created_at timestamptz not null default now()
);
create table public.decisions (
  id uuid primary key default gen_random_uuid(), title text not null, context text not null default '', outcome text not null,
  decided_on date not null default current_date, owner text not null default 'Group 27', created_at timestamptz not null default now()
);
create table public.meetings (
  id uuid primary key default gen_random_uuid(), title text not null, scheduled_at timestamptz not null,
  agenda text not null default '', notes text not null default '', created_at timestamptz not null default now()
);
create table public.resources (
  id uuid primary key default gen_random_uuid(), title text not null, url text not null default '', category text not null default 'General',
  note text not null default '', created_at timestamptz not null default now()
);
create table public.links (
  id uuid primary key default gen_random_uuid(), label text not null check (char_length(label) between 1 and 120),
  url text not null check (url ~* '^https://'), created_at timestamptz not null default now()
);
create table public.polls (
  id uuid primary key default gen_random_uuid(), question text not null, options jsonb not null default '[]'::jsonb,
  votes jsonb not null default '{}'::jsonb, status text not null default 'Open' check (status in ('Open','Closed')), created_at timestamptz not null default now()
);
create table public.team_members (
  id uuid primary key default gen_random_uuid(), name text not null, role text not null default '', email text not null default '',
  linkedin text not null default '', location text not null default '', created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;
alter table public.decisions enable row level security;
alter table public.meetings enable row level security;
alter table public.resources enable row level security;
alter table public.links enable row level security;
alter table public.polls enable row level security;
alter table public.team_members enable row level security;

-- Every authenticated cohort member shares the same records. Anonymous/public users get no table access.
do $$
declare t text;
begin
  foreach t in array array['tasks','decisions','meetings','resources','links','polls','team_members'] loop
    execute format('create policy "authenticated members can read %1$s" on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy "authenticated members can add %1$s" on public.%1$I for insert to authenticated with check (true)', t);
    execute format('create policy "authenticated members can update %1$s" on public.%1$I for update to authenticated using (true) with check (true)', t);
    execute format('create policy "authenticated members can delete %1$s" on public.%1$I for delete to authenticated using (true)', t);
  end loop;
end $$;

-- Optional: for a stricter membership boundary, create an allowed_members table managed only
-- with the service role, then replace using (true) with an email membership check.
