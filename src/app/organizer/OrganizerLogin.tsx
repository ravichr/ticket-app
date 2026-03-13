"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";

export function OrganizerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) {
          setMessage(error.message);
          setLoading(false);
          return;
        }
        setMessage("Check your email to confirm your account, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          setMessage(error.message);
          setLoading(false);
          return;
        }
        window.location.href = "/organizer";
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm text-white/70 mb-1">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="you@organization.org"
        />
      </div>
      <div>
        <label className="block text-sm text-white/70 mb-1">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          placeholder="••••••••"
        />
      </div>
      {message && (
        <p className={`text-sm ${message.includes("Confirm") ? "text-[var(--accent)]" : "text-red-400"}`}>
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-lg bg-[var(--accent)] text-black font-medium hover:bg-[var(--accent-muted)] disabled:opacity-50"
      >
        {loading ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
      </button>
      <button
        type="button"
        onClick={() => {
          setIsSignUp((v) => !v);
          setMessage("");
        }}
        className="w-full text-sm text-white/60 hover:text-white/80"
      >
        {isSignUp ? "Already have an account? Sign in" : "No account? Sign up"}
      </button>
    </form>
  );
}
