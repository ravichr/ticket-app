import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { Scanner } from "./Scanner";

export default async function ScanPage({
  searchParams,
}: {
  searchParams: Promise<{ eventId?: string }>;
}) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/organizer");

  const { eventId } = await searchParams;
  if (!eventId) redirect("/organizer");

  const { data: event } = await supabase
    .from("events")
    .select("id, name")
    .eq("id", eventId)
    .single();
  if (!event) redirect("/organizer");

  const { data: org } = await supabase
    .from("organizers")
    .select("id")
    .eq("user_id", user.id)
    .eq("event_id", eventId)
    .single();
  if (!org) redirect("/organizer");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/organizer" className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </Link>
          <Link href="/organizer" className="text-sm text-white/80 hover:text-white">
            ← Events
          </Link>
        </div>
      </header>
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        <h1 className="text-xl font-bold text-white mb-1">{event.name}</h1>
        <p className="text-white/60 text-sm mb-6">Scan ticket QR code at entry</p>
        <Scanner eventId={eventId} />
      </main>
    </div>
  );
}
