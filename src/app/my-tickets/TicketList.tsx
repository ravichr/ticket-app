"use client";

import { useState } from "react";
import { QRCode } from "@/components/QRCode";

interface Ticket {
  id: string;
  event_id: string;
  buyer_email: string;
  buyer_name: string | null;
  redeemed_at: string | null;
  created_at: string;
}

interface EventInfo {
  id: string;
  name: string;
  venue: string | null;
  event_start: string;
}

export function TicketList() {
  const [email, setEmail] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [events, setEvents] = useState<Record<string, EventInfo>>({});
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [tokens, setTokens] = useState<Record<string, string>>({});

  async function lookup() {
    const e = email.trim().toLowerCase();
    if (!e) return;
    setLoading(true);
    setSearched(true);
    setTickets([]);
    setEvents({});
    setTokens({});
    try {
      const res = await fetch(`/api/tickets/by-email?email=${encodeURIComponent(e)}`);
      const data = await res.json();
      if (!res.ok) {
        setTickets([]);
        setLoading(false);
        return;
      }
      const list = (data.tickets ?? []) as Ticket[];
      setTickets(list);
      const eventIds = Array.from(new Set(list.map((t) => t.event_id)));
      const evRes = await fetch("/api/events");
      const evData = await evRes.json();
      const evMap: Record<string, EventInfo> = {};
      (evData.events ?? []).forEach((ev: EventInfo) => {
        if (eventIds.includes(ev.id)) evMap[ev.id] = ev;
      });
      setEvents(evMap);
      for (const t of list) {
        const tr = await fetch(
          `/api/tickets/token?ticketId=${encodeURIComponent(t.id)}&email=${encodeURIComponent(e)}`
        );
        const tok = await tr.json();
        if (tok.token) {
          setTokens((prev) => ({ ...prev, [t.id]: tok.token }));
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup();
        }}
        className="flex gap-2"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-[var(--accent)] text-black font-medium hover:bg-[var(--accent-muted)] disabled:opacity-50"
        >
          {loading ? "Loading…" : "Find"}
        </button>
      </form>

      {searched && !loading && tickets.length === 0 && (
        <p className="text-white/60">No tickets found for this email.</p>
      )}

      {tickets.length > 0 && (
        <ul className="space-y-6">
          {tickets.map((t) => {
            const ev = events[t.event_id];
            const token = tokens[t.id];
            return (
              <li
                key={t.id}
                className="rounded-xl border border-white/10 bg-[var(--card)] p-5"
              >
                <h3 className="font-semibold text-white">
                  {ev?.name ?? "Event"}
                </h3>
                {ev?.venue && (
                  <p className="text-white/60 text-sm">{ev.venue}</p>
                )}
                <p className="text-white/50 text-sm mt-1">
                  {ev?.event_start
                    ? new Date(ev.event_start).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : ""}
                </p>
                {t.redeemed_at && (
                  <p className="text-amber-400 text-sm mt-2">
                    Already used at door
                  </p>
                )}
                <div className="mt-4 flex items-start gap-4">
                  {token ? (
                    <QRCode value={token} size={140} />
                  ) : (
                    <div className="w-[140px] h-[140px] bg-white/10 rounded-lg flex items-center justify-center text-white/50 text-sm">
                      Loading QR…
                    </div>
                  )}
                  <div className="text-sm text-white/70">
                    <p>Show this QR at the entrance.</p>
                    <p className="mt-1 text-white/50">
                      {t.buyer_name || t.buyer_email}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
