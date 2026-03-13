import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { OrganizerDashboard } from "./OrganizerDashboard";
import { OrganizerLogin } from "./OrganizerLogin";

export default async function OrganizerPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-white/10 px-4 py-4">
          <div className="max-w-4xl mx-auto">
            <Link href="/" className="text-xl font-semibold text-[var(--accent)]">
              TicketApp
            </Link>
          </div>
        </header>
        <main className="flex-1 max-w-md mx-auto w-full px-4 py-16">
          <h1 className="text-2xl font-bold text-white mb-2">
            Organizer login
          </h1>
          <p className="text-white/60 text-sm mb-6">
            Sign in to verify tickets at the door.
          </p>
          <OrganizerLogin />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </Link>
          <form action="/api/auth/signout" method="post">
            <button
              type="submit"
              className="text-sm text-white/70 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">My events</h1>
        <OrganizerDashboard />
      </main>
    </div>
  );
}
