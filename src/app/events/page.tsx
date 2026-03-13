import Link from "next/link";
import { getEvents } from "./actions";

export default async function EventsPage() {
  const events = await getEvents();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </Link>
          <nav className="flex gap-4">
            <Link href="/events" className="text-sm text-white font-medium">
              Events
            </Link>
            <Link href="/my-tickets" className="text-sm text-white/80 hover:text-white">
              My tickets
            </Link>
            <Link href="/organizer" className="text-sm text-white/80 hover:text-white">
              Organizer
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">Upcoming events</h1>
        {events.length === 0 ? (
          <p className="text-white/60">No events yet. Check back later.</p>
        ) : (
          <ul className="space-y-4">
            {events.map((ev) => (
              <li key={ev.id}>
                <Link
                  href={`/events/${ev.id}`}
                  className="block rounded-xl border border-white/10 bg-[var(--card)] p-5 hover:border-white/20 transition"
                >
                  <h2 className="font-semibold text-white text-lg">{ev.name}</h2>
                  {ev.venue && (
                    <p className="text-white/60 text-sm mt-1">{ev.venue}</p>
                  )}
                  <p className="text-white/50 text-sm mt-2">
                    {new Date(ev.event_start).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  <p className="text-[var(--accent)] text-sm mt-2">
                    {ev.price_cents === 0 ? "Free" : `$${(ev.price_cents / 100).toFixed(2)}`}{" "}
                    · Get tickets →
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
