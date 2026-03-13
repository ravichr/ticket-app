"use server";

import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function getEvents() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .order("event_start", { ascending: true });
  return (data ?? []) as Array<{
    id: string;
    name: string;
    description: string | null;
    venue: string | null;
    event_start: string;
    event_end: string | null;
    max_tickets: number | null;
    price_cents: number;
  }>;
}
