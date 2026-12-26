import { supabase, getSyncUserId } from "./client";

export async function loadStudyDaysFromSupabase(): Promise<string[] | null> {
  if (!supabase) return null;
  const userId = await getSyncUserId();
  const { data, error } = await supabase.from("study_days").select("day").eq("device_id", userId);
  if (error) throw error;
  return (data as { day: string }[]).map((r) => r.day);
}

export async function recordStudyDayToSupabase(day: string): Promise<void> {
  if (!supabase) return;
  const userId = await getSyncUserId();
  const { error } = await supabase.from("study_days").upsert({ device_id: userId, day });
  if (error) throw error;
}
