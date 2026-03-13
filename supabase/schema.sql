-- TicketApp schema for Supabase (run in SQL Editor)
-- Enables Row Level Security (RLS) for security

-- Events (organizers create these)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  venue text,
  event_start timestamptz not null,
  event_end timestamptz,
  max_tickets int,
  price_cents int not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Organizers: link Supabase auth users to organizer role
create table if not exists public.organizers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  unique(user_id, event_id)
);

-- Tickets: one per purchase (one row can be "quantity" if you prefer; we use one row per ticket for simpler verification)
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  buyer_email text not null,
  buyer_name text,
  redeemed_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists tickets_event_id on public.tickets(event_id);
create index if not exists tickets_redeemed_at on public.tickets(redeemed_at);

-- Public can read events (no auth required for listing)
alter table public.events enable row level security;
create policy "Anyone can read events"
  on public.events for select using (true);

-- Only service role or API with secret can insert/update events (we do this from API routes with anon key + RLS bypass or a dedicated role).
-- For simplicity: allow insert/update for authenticated users that are in organizers for this event, or we use a single "admin" approach.
-- Here we allow authenticated users to manage events they organize:
create policy "Organizers can update their events"
  on public.events for all
  using (
    exists (
      select 1 from public.organizers o
      where o.event_id = events.id and o.user_id = auth.uid()
    )
  );

-- Allow insert events only if we have an "organizer" role - for first event we need a way to add organizers.
-- Easiest: allow any authenticated user to create an event and become its organizer (non-profit small team).
create policy "Authenticated users can create events"
  on public.events for insert with check (true);

-- After insert, add current user as organizer (trigger or app logic). We'll do in app: after creating event, insert into organizers.

-- Organizers: users can read their own rows
create policy "Users can read own organizer rows"
  on public.organizers for select using (auth.uid() = user_id);
create policy "Users can insert organizer row for themselves"
  on public.organizers for insert with check (auth.uid() = user_id);

-- Tickets: public can insert (purchase) - no auth required for buyers
alter table public.tickets enable row level security;
create policy "Anyone can insert tickets"
  on public.tickets for insert with check (true);
-- Only organizers can read tickets (for their events). "My tickets" by email is done via API with service role.
create policy "Organizers can read tickets for their event"
  on public.tickets for select
  using (
    exists (
      select 1 from public.organizers o
      where o.event_id = tickets.event_id and o.user_id = auth.uid()
    )
  );
-- Redeem: only organizers of the event can update redeemed_at
create policy "Organizers can update tickets for their event"
  on public.tickets for update
  using (
    exists (
      select 1 from public.organizers o
      where o.event_id = tickets.event_id and o.user_id = auth.uid()
    )
  );

-- Buyers look up tickets by email (no login). Function runs with definer rights so it can read tickets.
create or replace function public.tickets_by_email(lookup_email text)
returns setof public.tickets
language sql
security definer
set search_path = public
as $$
  select * from public.tickets where buyer_email = lower(trim(lookup_email)) order by created_at desc;
$$;
-- Allow anon/authenticated to call this function (they can only get tickets for the email they pass)
grant execute on function public.tickets_by_email(text) to anon;
grant execute on function public.tickets_by_email(text) to authenticated;
