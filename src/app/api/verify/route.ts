import { createServerSupabaseClient } from "@/lib/supabase-server";
import { verifyTicketPayload } from "@/lib/ticket-signing";
import { NextRequest, NextResponse } from "next/server";

/** Verify a signed ticket token and redeem it. Requires organizer auth. */
export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  if (!token) {
    return NextResponse.json(
      { error: "token required", valid: false },
      { status: 400 }
    );
  }

  const parsed = verifyTicketPayload(token);
  if (!parsed) {
    return NextResponse.json({
      valid: false,
      error: "Invalid or tampered ticket",
    });
  }

  const { data: organizer } = await supabase
    .from("organizers")
    .select("id")
    .eq("user_id", user.id)
    .eq("event_id", parsed.eventId)
    .single();
  if (!organizer) {
    return NextResponse.json({
      valid: false,
      error: "You are not an organizer for this event",
    });
  }

  const { data: ticket, error } = await supabase
    .from("tickets")
    .select("id, buyer_name, redeemed_at")
    .eq("id", parsed.ticketId)
    .eq("event_id", parsed.eventId)
    .single();
  if (error || !ticket) {
    return NextResponse.json({
      valid: false,
      error: "Ticket not found",
    });
  }

  if (ticket.redeemed_at) {
    return NextResponse.json({
      valid: true,
      alreadyRedeemed: true,
      redeemedAt: ticket.redeemed_at,
      buyerName: ticket.buyer_name,
    });
  }

  const { error: updateErr } = await supabase
    .from("tickets")
    .update({ redeemed_at: new Date().toISOString() })
    .eq("id", parsed.ticketId);
  if (updateErr) {
    return NextResponse.json(
      { valid: true, error: "Failed to mark as redeemed" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    valid: true,
    redeemed: true,
    buyerName: ticket.buyer_name,
  });
}
