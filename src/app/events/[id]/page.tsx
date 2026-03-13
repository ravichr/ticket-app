import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { PurchaseForm } from "./PurchaseForm";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: event, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (error || !event) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </Link>
          <Link href="/events" className="text-sm text-white/80 hover:text-white">
            ← Events
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-white">{event.name}</h1>
        {event.venue && (
          <p className="text-white/60 mt-1">at {event.venue}</p>
        )}
        <p className="text-white/50 text-sm mt-2">
          {new Date(event.event_start).toLocaleString(undefined, {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </p>
        {event.description && (
          <p className="text-white/80 mt-4 whitespace-pre-wrap">
            {event.description}
          </p>
        )}
        <p className="mt-4 text-[var(--accent)] font-medium">
          {event.price_cents === 0 ? "Free entry" : `$${(event.price_cents / 100).toFixed(2)} per ticket`}
        </p>

        <div className="mt-8 p-6 rounded-xl border border-white/10 bg-[var(--card)]">
          <h2 className="font-semibold text-white mb-4">Get tickets</h2>
          <PurchaseForm eventId={event.id} />
        </div>
      </main>
    </div>
  );
}
