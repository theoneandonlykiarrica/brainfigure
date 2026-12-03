import { supabase, getDeviceId } from "./client";
import type { Deck } from "../decks";

export async function loadDecksFromSupabase(): Promise<Deck[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("decks").select("*").eq("device_id", getDeviceId());
  if (error || !data) return null;
  return data.map((r: any) => ({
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
  await supabase.from("decks").upsert({
    id: deck.id,
    device_id: getDeviceId(),
    name: deck.name,
    course: deck.course,
    created_at: deck.createdAt,
    materials: deck.materials,
    notes: deck.notes ?? null,
    cards: deck.cards,
    oral_attempts: deck.oralAttempts ?? [],
  });
}

export async function deleteDeckFromSupabase(id: string): Promise<void> {
  if (!supabase) return;
  await supabase.from("decks").delete().eq("id", id).eq("device_id", getDeviceId());
}
