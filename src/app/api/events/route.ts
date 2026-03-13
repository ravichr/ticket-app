import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_start", { ascending: true });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ events: data ?? [] });
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const {
    name,
    description,
    venue,
    event_start,
    event_end,
    max_tickets,
    price_cents = 0,
  } = body;
  if (!name?.trim() || !event_start) {
    return NextResponse.json(
      { error: "name and event_start are required" },
      { status: 400 }
    );
  }

  const { data: event, error: insertErr } = await supabase
    .from("events")
    .insert({
      name: name.trim(),
      description: description?.trim() || null,
      venue: venue?.trim() || null,
      event_start: event_start,
      event_end: event_end || null,
      max_tickets: max_tickets ?? null,
      price_cents: Math.max(0, Number(price_cents) || 0),
    })
    .select("id")
    .single();
  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  await supabase.from("organizers").insert({
    user_id: user.id,
    event_id: event.id,
  });

  return NextResponse.json({ event: { id: event.id, ...body } });
}
