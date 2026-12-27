import { supabase, getSyncUserId } from "./client";
import type { Deck } from "../decks";

type DeckRow = {
  id: string;
  name: string;
  course: string;
  created_at: number;
  materials: string | null;
  notes: string | null;
  cards: Deck["cards"] | null;
  oral_attempts: Deck["oralAttempts"] | null;
};

export async function loadDecksFromSupabase(): Promise<Deck[] | null> {
  if (!supabase) return null;
  const userId = await getSyncUserId();
  const { data, error } = await supabase.from("decks").select("*").eq("device_id", userId);
  if (error) throw error;
  return (data as DeckRow[]).map((r) => ({
    id: r.id,
    name: r.name,
    course: r.course,
    createdAt: r.created_at,
    materials: r.materials ?? "",
    notes: r.notes ?? undefined,
    cards: r.cards ?? [],
    oralAttempts: r.oral_attempts ?? [],
  }));
}

export async function upsertDeckToSupabase(deck: Deck): Promise<void> {
  if (!supabase) return;
  const userId = await getSyncUserId();
  const { error } = await supabase.from("decks").upsert({
    id: deck.id,
    device_id: userId,
    name: deck.name,
    course: deck.course,
    created_at: deck.createdAt,
    materials: deck.materials,
    notes: deck.notes ?? null,
    cards: deck.cards,
    oral_attempts: deck.oralAttempts ?? [],
  });
  if (error) throw error;
}

export async function deleteDeckFromSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const userId = await getSyncUserId();
  const { error } = await supabase.from("decks").delete().eq("id", id).eq("device_id", userId);
  if (error) throw error;
}
