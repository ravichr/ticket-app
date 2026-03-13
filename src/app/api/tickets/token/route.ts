import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { buildTicketToken } from "@/lib/ticket-signing";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Returns a signed token for a ticket (for QR). Caller must prove they own the ticket (e.g. we only allow for tickets returned by tickets_by_email). */
export async function GET(req: NextRequest) {
  const ticketId = req.nextUrl.searchParams.get("ticketId");
  const email = req.nextUrl.searchParams.get("email");
  if (!ticketId || !email) {
    return NextResponse.json(
      { error: "ticketId and email required" },
      { status: 400 }
    );
  }
  const supabase = createClient(supabaseUrl, supabaseAnon);
  const { data: ticket, error } = await supabase
    .from("tickets")
    .select("id, event_id, created_at")
    .eq("id", ticketId)
    .eq("buyer_email", email.trim().toLowerCase())
    .single();
  if (error || !ticket) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }
  try {
    const token = buildTicketToken(
      ticket.id,
      ticket.event_id,
      ticket.created_at
    );
    return NextResponse.json({ token });
  } catch {
    return NextResponse.json(
      { error: "Token generation not configured" },
      { status: 500 }
    );
  }
}
