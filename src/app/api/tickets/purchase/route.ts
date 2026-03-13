import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { eventId, buyerEmail, buyerName, quantity = 1 } = body as {
      eventId: string;
      buyerEmail: string;
      buyerName?: string;
      quantity?: number;
    };
    if (!eventId || !buyerEmail?.trim()) {
      return NextResponse.json(
        { error: "eventId and buyerEmail are required" },
        { status: 400 }
      );
    }
    const email = buyerEmail.trim().toLowerCase();
    const qty = Math.min(Math.max(1, Number(quantity) || 1), 20);

    const supabase = createClient(supabaseUrl, supabaseAnon);
    const { data: event, error: eventErr } = await supabase
      .from("events")
      .select("id, max_tickets, price_cents")
      .eq("id", eventId)
      .single();
    if (eventErr || !event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const { count } = await supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("event_id", eventId);
    const sold = count ?? 0;
    const max = event.max_tickets ?? 99999;
    if (sold + qty > max) {
      return NextResponse.json(
        { error: "Not enough tickets available" },
        { status: 400 }
      );
    }

    const rows = Array.from({ length: qty }, () => ({
      event_id: eventId,
      buyer_email: email,
      buyer_name: buyerName?.trim() || null,
    }));
    const { data: inserted, error } = await supabase
      .from("tickets")
      .insert(rows)
      .select("id, event_id, created_at");
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      tickets: inserted,
      message: `You have ${inserted!.length} ticket(s). Check your email for the link to view them.`,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Purchase failed" },
      { status: 500 }
    );
  }
}
