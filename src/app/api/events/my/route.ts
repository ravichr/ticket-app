import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized", events: [] }, { status: 401 });
  }

  const { data: orgRows } = await supabase
    .from("organizers")
    .select("event_id")
    .eq("user_id", user.id);
  const eventIds = (orgRows ?? []).map((r) => r.event_id).filter(Boolean);
  if (eventIds.length === 0) {
    return NextResponse.json({ events: [] });
  }

  const { data: events, error } = await supabase
    .from("events")
    .select("*")
    .in("id", eventIds)
    .order("event_start", { ascending: true });
  if (error) {
    return NextResponse.json({ error: error.message, events: [] }, { status: 500 });
  }
  return NextResponse.json({ events: events ?? [] });
}
