export interface Event {
  id: string;
  name: string;
  description: string | null;
  venue: string | null;
  event_start: string;
  event_end: string | null;
  max_tickets: number | null;
  price_cents: number;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  event_id: string;
  buyer_email: string;
  buyer_name: string | null;
  redeemed_at: string | null;
  created_at: string;
}

export interface EventWithDetails extends Event {
  event?: Event;
}
