import { supabase, getDeviceId } from "./client";

export async function loadStudyDaysFromSupabase(): Promise<string[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("study_days").select("day").eq("device_id", getDeviceId());
  if (error || !data) return null;
  return data.map((r: any) => r.day);
}

export async function recordStudyDayToSupabase(day: string): Promise<void> {
  if (!supabase) return;
  await supabase.from("study_days").upsert({ device_id: getDeviceId(), day });
}
