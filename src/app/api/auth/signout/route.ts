import { createServerSupabaseClient } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  const url = new URL("/organizer", req.nextUrl.origin);
  return NextResponse.redirect(url, 302);
}
