import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <span className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </span>
          <nav className="flex gap-4">
            <Link
              href="/events"
              className="text-sm text-white/80 hover:text-white"
            >
              Events
            </Link>
            <Link
              href="/my-tickets"
              className="text-sm text-white/80 hover:text-white"
            >
              My tickets
            </Link>
            <Link
              href="/organizer"
              className="text-sm text-white/80 hover:text-white"
            >
              Organizer
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <h1 className="text-4xl md:text-5xl font-bold text-center text-white mb-3">
          Non-profit event tickets
        </h1>
        <p className="text-white/70 text-center max-w-md mb-10">
          Purchase tickets securely and have them verified at the door. Free and
          secure for your organization.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/events"
            className="px-6 py-3 rounded-lg bg-[var(--accent)] text-black font-medium hover:bg-[var(--accent-muted)] hover:text-white transition"
          >
            Browse events
          </Link>
          <Link
            href="/my-tickets"
            className="px-6 py-3 rounded-lg border border-white/30 text-white/90 hover:bg-white/10 transition"
          >
            View my tickets
          </Link>
        </div>
      </main>

      <footer className="border-t border-white/10 px-4 py-6 text-center text-white/50 text-sm">
        TicketApp — Free &amp; secure for non-profits
      </footer>
    </div>
  );
}
