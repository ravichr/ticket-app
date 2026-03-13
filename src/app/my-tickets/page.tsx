import Link from "next/link";
import { TicketList } from "./TicketList";

export default function MyTicketsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </Link>
          <nav className="flex gap-4">
            <Link href="/events" className="text-sm text-white/80 hover:text-white">
              Events
            </Link>
            <Link href="/my-tickets" className="text-sm text-white font-medium">
              My tickets
            </Link>
            <Link href="/organizer" className="text-sm text-white/80 hover:text-white">
              Organizer
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">My tickets</h1>
        <p className="text-white/60 text-sm mb-6">
          Enter the email you used to purchase tickets.
        </p>
        <TicketList />
      </main>
    </div>
  );
}
