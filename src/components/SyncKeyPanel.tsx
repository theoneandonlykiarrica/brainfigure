import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase, resetSyncUserCache } from "@/lib/supabase/client";
import { clearSyncKey, getSyncKey, getSyncKeyLabel, hasSyncKey, setSyncKey } from "@/lib/sync-key";
import { Cloud, Copy, Trash2, Smartphone } from "lucide-react";

export function SyncKeyPanel() {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState<string | null>(null);
  const [syncOn, setSyncOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSaved(getSyncKey());
    setSyncOn(!!supabase);
  }, []);

  async function save() {
    try {
      setBusy(true);
      setSyncKey(key);
      resetSyncUserCache();
      setSaved(getSyncKey());
      setKey("");
      toast.success("Sync key saved. Reloading to sync…");
      // small delay so toast shows, then reload to merge remote decks
      setTimeout(() => window.location.reload(), 600);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save key.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (
      !confirm(
        "Remove sync key? This device will use its private anonymous ID again. Shared decks stay in the cloud under the old key.",
      )
    )
      return;
    clearSyncKey();
    resetSyncUserCache();
    setSaved(null);
    toast.success("Sync key removed. Reloading…");
    setTimeout(() => window.location.reload(), 400);
  }

  return (
    <section className="stat-panel mt-4">
      <h2 className="flex items-center gap-2 font-serif text-xl font-bold">
        <Smartphone className="size-5 text-primary" /> Cloud sync — phone & Vercel
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Cards live in this browser by default. To make them persist on your <b>phone</b> and after
        hosting on <b>Vercel</b>, set a <b>Sync Passphrase</b> on this device and enter the{" "}
        <b>same</b> phrase on your phone. No accounts — the passphrase is hashed to a shareable
        cloud ID.
      </p>

      {!supabase ? (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          <b>Not configured:</b> set <code>VITE_SUPABASE_URL</code> +{" "}
          <code>VITE_SUPABASE_ANON_KEY</code> in Vercel (and <code>.env</code> locally), enable{" "}
          <b>Anonymous Sign-Ins</b> in Supabase Auth, and run <code>supabase/schema.sql</code> (now
          includes <code>hk-%</code> shared policy). Then redeploy.
        </div>
      ) : saved ? (
        <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm dark:bg-green-950">
          <p className="font-medium text-green-900 dark:text-green-100">
            <Cloud className="mr-1 inline size-4" /> Sync ON — key <code>{getSyncKeyLabel()}</code>{" "}
            · This device and any device with the same passphrase share the same cloud decks.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(saved);
                toast.success("Passphrase copied.");
              }}
            >
              <Copy className="size-4" /> Copy passphrase
            </Button>
            <Button size="sm" variant="outline" onClick={remove}>
              <Trash2 className="size-4" /> Remove key
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Phone: open your Vercel URL → Settings → paste same passphrase → decks sync on next
            load. localhost on phone won’t work (each phone has its own localhost) — use Vercel URL
            or LAN IP with same Supabase env.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            <Input
              placeholder="Pick a passphrase — e.g. brain-kiarrica-2026"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="min-w-[240px] flex-1"
              onKeyDown={(e) => e.key === "Enter" && save()}
            />
            <Button onClick={save} disabled={busy || !key.trim()}>
              Save & sync
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Tip: use something memorable + private (like <code>my-app-kiarrica-42</code>). Anyone
            with it can read those cloud decks — it’s the password.{" "}
            {syncOn ? "Supabase connected ✓" : "Add env vars to enable."}
          </p>
        </>
      )}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium">How it persists on Vercel/phone</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
          <li>
            Create Supabase project → enable Anonymous Sign-Ins → run{" "}
            <code>supabase/schema.sql</code> in SQL Editor.
          </li>
          <li>
            Vercel → Project Settings → Environment Variables → add <code>VITE_SUPABASE_URL</code>{" "}
            &amp; <code>VITE_SUPABASE_ANON_KEY</code> → Redeploy.
          </li>
          <li>
            This device → Settings → set passphrase → cards auto-save to Supabase under{" "}
            <code>hk-&lt;hash&gt;</code>.
          </li>
          <li>
            Phone → open Vercel URL → Settings → same passphrase → refresh → decks appear. No more
            “lost on phone”.
          </li>
          <li>
            Without a passphrase, each browser stays private (old behavior) — still works offline.
          </li>
        </ol>
      </details>
    </section>
  );
}
