import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { CreateEventForm } from "../CreateEventForm";

export default async function CreateEventPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/organizer");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/10 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/organizer" className="text-xl font-semibold text-[var(--accent)]">
            TicketApp
          </Link>
          <Link href="/organizer" className="text-sm text-white/80 hover:text-white">
            ← Back
          </Link>
        </div>
      </header>
      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">Create event</h1>
        <CreateEventForm />
      </main>
    </div>
  );
}
