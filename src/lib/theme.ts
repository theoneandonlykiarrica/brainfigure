import { useSyncExternalStore } from "react";
const KEY = "hearth.theme";
const listeners = new Set<() => void>();
const get = () => document.documentElement.classList.contains("dark");
export function useDark() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get,
    () => false,
  );
}
export function toggleDark() {
  const next = !get();
  document.documentElement.classList.toggle("dark", next);
  try {
    localStorage.setItem(KEY, next ? "dark" : "light");
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
