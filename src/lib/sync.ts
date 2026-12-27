import type { Deck } from "./decks";

/** Preserve local edits when a remote copy has the same ID. */
export function mergeDecks(local: Deck[], remote: Deck[]): Deck[] {
  const ids = new Set(local.map((deck) => deck.id));
  return [...local, ...remote.filter((deck) => !ids.has(deck.id))];
}

export function reportSyncError() {
  if (typeof window === "undefined") return;
  void import("sonner").then(({ toast }) =>
    toast.error("Cloud sync failed. Your local data is still available.", {
      id: "cloud-sync-error",
    }),
  );
}
