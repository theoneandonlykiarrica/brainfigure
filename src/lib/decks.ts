// Deck store: localStorage cache with Supabase write-through sync.
import { useSyncExternalStore } from "react";
import { reportSyncError } from "./sync";
import { upsertDeckToSupabase, deleteDeckFromSupabase } from "./supabase/decks";
import type { OralAttempt } from "./oral";
import type { CategoryId } from "./categories";

export type Card = {
  id: string;
  front: string;
  back: string;
  topic: string;
  streak: number; // consecutive "Got it"
  reviews: number;
  lastRating?: "got" | "learning";
  example?: string | undefined; // worked example or code from the materials
  exampleKind?: "code" | "text" | undefined;
  image?: string | undefined; // diagram shown on the back (data URL)
  tip?: string | undefined;
  category?: CategoryId | undefined; // terminology, algorithms, architecture, practical, tradeoffs
};

export type Deck = {
  id: string;
  name: string;
  course: string;
  createdAt: number;
  cards: Card[];
  materials: string; // extracted text, kept for quiz generation
  notes?: string | undefined;
  oralAttempts?: OralAttempt[] | undefined;
};

export const DECKS_KEY = "studydeck.decks.v1";
const KEY = DECKS_KEY;
let cache: Deck[] | null = null;
const listeners = new Set<() => void>();

function read(): Deck[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Deck[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(decks: Deck[]) {
  cache = decks;
  try {
    localStorage.setItem(KEY, JSON.stringify(decks));
  } catch {
    // storage full (usually many images): keep in memory and warn
    cache = decks;
    import("sonner").then(({ toast }) =>
      toast.error(
        "Your browser's storage is full, so this change may not survive a refresh. Try removing some card images.",
      ),
    );
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getSavedDecks() {
  return read();
}

/** Refresh subscribers only after a backup transaction has persisted successfully. */
export function refreshDecks() {
  cache = null;
  listeners.forEach((l) => l());
}

/** null while server rendering / before hydration */
export function useDecks(): Deck[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function useDeck(id: string): Deck | undefined | null {
  const decks = useDecks();
  if (decks === null) return null;
  return decks.find((d) => d.id === id);
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function saveDeck(deck: Deck) {
  const decks = read();
  const exists = decks.some((d) => d.id === deck.id);
  write(exists ? decks.map((d) => (d.id === deck.id ? deck : d)) : [deck, ...decks]);
  void upsertDeckToSupabase(deck).catch(reportSyncError);
}

export function updateDeck(id: string, fn: (d: Deck) => Deck) {
  const updated = read().map((d) => (d.id === id ? fn(d) : d));
  write(updated);
  const deck = updated.find((d) => d.id === id);
  if (deck) void upsertDeckToSupabase(deck).catch(reportSyncError);
}

export function deleteDeck(id: string) {
  write(read().filter((d) => d.id !== id));
  void deleteDeckFromSupabase(id).catch(reportSyncError);
}

export function isMastered(c: Card) {
  return c.lastRating === "got" && c.streak >= 1;
}

export function masteryPercent(deck: Deck) {
  if (deck.cards.length === 0) return 0;
  return Math.round((deck.cards.filter(isMastered).length / deck.cards.length) * 100);
}

export function newCard(
  front: string,
  back: string,
  topic: string,
  extra: Partial<Pick<Card, "example" | "exampleKind" | "image" | "tip" | "category">> = {},
): Card {
  return { id: uid(), front, back, topic, streak: 0, reviews: 0, ...extra };
}

export function normalizeFront(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Drop cards whose front already exists (in any deck, or earlier in the list). */
export function withoutDuplicates<T extends { front: string }>(
  cards: T[],
  existingFronts: string[],
): T[] {
  const seen = new Set(existingFronts.map(normalizeFront));
  return cards.filter((c) => {
    const k = normalizeFront(c.front);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function allFronts(decks: Deck[], exceptDeckId?: string) {
  return decks.filter((d) => d.id !== exceptDeckId).flatMap((d) => d.cards.map((c) => c.front));
}
