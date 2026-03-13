"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreateEventForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [maxTickets, setMaxTickets] = useState("");
  const [priceCents, setPriceCents] = useState("0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          venue: venue.trim() || null,
          event_start: eventStart || null,
          event_end: eventEnd || null,
          max_tickets: maxTickets ? parseInt(maxTickets, 10) : null,
          price_cents: Math.max(0, Math.round(parseFloat(priceCents) * 100) || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create event");
        setLoading(false);
        return;
      }
      router.push("/organizer");
      router.refresh();
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm text-white/70 mb-1">Event name *</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="Annual Gala 2025"
        />
      </div>
      <div>
        <label className="block text-sm text-white/70 mb-1">Venue</label>
        <input
          type="text"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="Community Hall"
        />
      </div>
      <div>
        <label className="block text-sm text-white/70 mb-1">Start date & time *</label>
        <input
          type="datetime-local"
          required
          value={eventStart}
          onChange={(e) => setEventStart(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
      </div>
      <div>
        <label className="block text-sm text-white/70 mb-1">End date & time</label>
        <input
          type="datetime-local"
          value={eventEnd}
          onChange={(e) => setEventEnd(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
      </div>
      <div>
        <label className="block text-sm text-white/70 mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="What's this event about?"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/70 mb-1">Max tickets</label>
          <input
            type="number"
            min={0}
            value={maxTickets}
            onChange={(e) => setMaxTickets(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            placeholder="Unlimited"
          />
        </div>
        <div>
          <label className="block text-sm text-white/70 mb-1">Price ($)</label>
          <input
            type="number"
            min={0}
            step={0.01}
            value={priceCents}
            onChange={(e) => setPriceCents(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            placeholder="0"
          />
        </div>
      </div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-lg bg-[var(--accent)] text-black font-medium hover:bg-[var(--accent-muted)] disabled:opacity-50"
      >
        {loading ? "Creating…" : "Create event"}
      </button>
    </form>
  );
}
