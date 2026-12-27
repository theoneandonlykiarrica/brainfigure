import { createClient } from "@supabase/supabase-js";

const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

let pending: Promise<string> | null = null;

/** Supabase anonymous users have a signed identity enforced by RLS. */
export function getSyncUserId(): Promise<string> {
  if (!supabase) return Promise.reject(new Error("Sync is not configured."));
  if (!pending) {
    const client = supabase;
    pending = (async () => {
      const { data: session, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      if (session.session) return session.session.user.id;
      const { data, error } = await client.auth.signInAnonymously();
      if (error || !data.user) throw error ?? new Error("Could not start sync.");
      return data.user.id;
    })().finally(() => {
      pending = null;
    });
  }
  return pending;
}
