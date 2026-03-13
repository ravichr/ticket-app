"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Event {
  id: string;
  name: string;
  venue: string | null;
  event_start: string;
}

export function OrganizerDashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/events/my", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setEvents(data.events ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-white/60">Loading your events…</p>;
  }

  if (events.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-[var(--card)] p-6">
        <p className="text-white/70">You have no events yet.</p>
        <Link
          href="/organizer/create"
          className="mt-4 inline-block text-[var(--accent)] hover:underline"
        >
          Create your first event →
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {events.map((ev) => (
        <li key={ev.id}>
          <Link
            href={`/organizer/scan?eventId=${ev.id}`}
            className="block rounded-xl border border-white/10 bg-[var(--card)] p-5 hover:border-[var(--accent)]/50 transition"
          >
            <h2 className="font-semibold text-white">{ev.name}</h2>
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
              Verify tickets at door →
            </p>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href="/organizer/create"
          className="block rounded-xl border border-dashed border-white/20 bg-white/5 p-5 hover:bg-white/10 text-white/70 hover:text-white transition text-center"
        >
          + Create new event
        </Link>
      </li>
    </ul>
  );
}
