import { useSyncExternalStore } from "react";
import { reportSyncError } from "./sync";
import { recordStudyDayToSupabase } from "./supabase/studyDays";

export const STUDY_DAYS_KEY = "studydeck.studydays.v1";
const KEY = STUDY_DAYS_KEY;

export function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Days in a row studied, ending today — or yesterday, so the streak isn't lost before you study today. */
export function computeStreak(days: string[], today: Date): number {
  const set = new Set(days);
  const d = new Date(today);
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

let cache: string[] | null = null;
const listeners = new Set<() => void>();
function read(): string[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    cache = [];
  }
  return cache;
}
export function recordStudyDay() {
  const k = dayKey(new Date());
  const days = read();
  if (days.includes(k)) return;
  cache = [...days, k].slice(-400);
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
  void recordStudyDayToSupabase(k).catch(reportSyncError);
  listeners.forEach((l) => l());
}
export function getStudyDays() {
  return read();
}
export function refreshStudyDays() {
  cache = null;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStreak(): { streak: number; studiedToday: boolean } | null {
  const days = useSyncExternalStore(subscribe, read, () => null);
  if (!days) return null;
  return {
    streak: computeStreak(days, new Date()),
    studiedToday: days.includes(dayKey(new Date())),
  };
}
