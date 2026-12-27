const KEY = "brainfigure.syncKey.v1";
const PREFIX = "hk-";

/**
 * Sync passphrase — deterministic cross-device ID.
 * No accounts per AGENTS.md: user picks a phrase on one device,
 * enters same phrase on another, both derive same device_id = hk-<hash>
 * and share Supabase rows via shared RLS policy.
 */

export function getSyncKey(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function hasSyncKey(): boolean {
  return !!getSyncKey();
}

export function setSyncKey(passphrase: string) {
  const v = passphrase.trim();
  if (!v) throw new Error("Enter a passphrase.");
  if (v.length < 4) throw new Error("Use at least 4 characters.");
  localStorage.setItem(KEY, v);
}

export function clearSyncKey() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export function getSyncKeyLabel(): string | null {
  const k = getSyncKey();
  if (!k) return null;
  // show hint without leaking full key
  return k.length <= 8 ? `${k.slice(0, 2)}…${k.slice(-2)}` : `${k.slice(0, 4)}…${k.slice(-2)}`;
}

async function sha256Hex(s: string): Promise<string> {
  const bytes = new TextEncoder().encode(s);
  // browser has crypto.subtle; fallback to simple hash for tests/node
  if (globalThis.crypto?.subtle) {
    const buf = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // fallback djb2 for test env
  let h = 5381;
  for (const c of s) h = ((h << 5) + h) ^ c.charCodeAt(0);
  return Math.abs(h).toString(16).padStart(16, "0");
}

/** hk-<64 hex> — used as Supabase device_id for shared rows */
export async function getSyncDeviceId(): Promise<string | null> {
  const k = getSyncKey();
  if (!k) return null;
  const hex = await sha256Hex(k);
  return `${PREFIX}${hex}`;
}

export function isSyncDeviceId(id: string): boolean {
  return id.startsWith(PREFIX);
}
