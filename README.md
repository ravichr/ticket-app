# TicketApp

A **free and secure** ticket system for non-profit organizations: a website for selling tickets and an organizer app to verify tickets at the door.

## Features

- **Public website**: Browse events, purchase tickets (by email), view "My tickets" with QR codes
- **Organizer app**: Sign in, create events, scan QR codes at entry to verify and redeem tickets
- **Security**: Tickets are signed with HMAC (server secret) so they cannot be forged; only organizers for an event can redeem
- **Free stack**: Next.js, Supabase (free tier), no payment processing (free events or handle payment offline)

## Tech stack

- **Next.js 14** (App Router)
- **Supabase**: Auth, PostgreSQL, RLS
- **QR codes**: Signed tokens (HMAC-SHA256), scanned via camera or paste

## Setup

### 1. Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run the contents of `supabase/schema.sql`.
3. In Project Settings → API: copy **Project URL** and **anon public** key.

### 2. Environment variables

Copy `.env.local.example` to `.env.local` and set:

```bash
# From Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

# Generate a secret for signing tickets (never expose this)
# e.g. run: openssl rand -hex 32
TICKET_SECRET=your-32-byte-hex-secret
```

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Security notes

- **TICKET_SECRET**: Keep this server-only (never in `NEXT_PUBLIC_*`). It is used to sign and verify ticket QR payloads; without it, tokens cannot be forged.
- **Supabase RLS**: Only organizers can read/update tickets for their events. Buyers look up tickets by email via the secure `tickets_by_email` function.
- **HTTPS**: Use HTTPS in production so cookies and tokens are not sent in the clear.
- **Organizer accounts**: Use strong passwords and (if available) enable MFA in Supabase for organizer accounts.

## Organizer app (PWA)

Organizers can install the app on their phone for door duty:

1. Open the site and go to **Organizer** → sign in.
2. On mobile, use “Add to Home Screen” (or “Install app”) so the scanner opens in full screen.
3. Create an event (or pick one), then **Verify tickets at door** to open the QR scanner.

## Flow

1. **Organizer**: Signs up → creates event → shares event page link.
2. **Attendee**: Opens event → enters email (and name, quantity) → gets tickets.
3. **Attendee**: Goes to **My tickets**, enters same email → sees tickets with QR codes.
4. **Organizer**: At the door, opens **Organizer** → selects event → scans QR (or pastes code). Ticket is marked redeemed; duplicate scans show “Already used”.

## License

Use freely for non-profit events.
