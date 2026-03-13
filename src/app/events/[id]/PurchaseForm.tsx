"use client";

import { useState } from "react";

export function PurchaseForm({ eventId }: { eventId: string }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/tickets/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          buyerEmail: email,
          buyerName: name || undefined,
          quantity: qty,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Purchase failed");
        return;
      }
      setStatus("done");
      setMessage(
        data.message || "Success! Use the link below to view your tickets."
      );
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="space-y-3">
        <p className="text-[var(--accent)]">{message}</p>
        <a
          href="/my-tickets"
          className="inline-block text-white/90 underline hover:text-white"
        >
          View my tickets →
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm text-white/70 mb-1">
          Email *
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="name" className="block text-sm text-white/70 mb-1">
          Name (optional)
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="Your name"
        />
      </div>
      <div>
        <label htmlFor="qty" className="block text-sm text-white/70 mb-1">
          Quantity
        </label>
        <input
          id="qty"
          type="number"
          min={1}
          max={20}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value) || 1)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
        />
      </div>
      {message && status === "error" && (
        <p className="text-red-400 text-sm">{message}</p>
      )}
      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full py-3 rounded-lg bg-[var(--accent)] text-black font-medium hover:bg-[var(--accent-muted)] hover:text-white disabled:opacity-50 transition"
      >
        {status === "loading" ? "Processing…" : "Get tickets"}
      </button>
    </form>
  );
}
