import { createClient } from "@supabase/supabase-js";
import { getSyncDeviceId } from "../sync-key";

const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

let pending: Promise<string> | null = null;

export function getSyncUserId(): Promise<string> {
  if (!supabase) return Promise.reject(new Error("Sync is not configured."));
  if (!pending) {
    const client = supabase;
    pending = (async () => {
      // Sync-Key mode: deterministic cross-device ID (for Vercel/phone persistence)
      const shared = await getSyncDeviceId();
      if (shared) {
        // ensure anon session exists (needed for RLS authenticated role) but return shared ID
        const { data: session } = await client.auth.getSession();
        if (!session.session) await client.auth.signInAnonymously().catch(() => {});
        return shared;
      }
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

/** Clear cached user so next call re-derives device ID after key change */
export function resetSyncUserCache() {
  pending = null;
}
