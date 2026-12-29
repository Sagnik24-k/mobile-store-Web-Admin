import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark" | "system";

// index.html reads the same key before the page is drawn, so that a dark page never flashes white.
const KEY = "theme";
const computerIsDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set<() => void>();

const read = (): Theme => {
  const saved = localStorage.getItem(KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
};
const isDark = () => read() === "dark" || (read() === "system" && computerIsDark.matches);

function apply() {
  document.documentElement.classList.toggle("dark", isDark());
  for (const listener of listeners) listener();
}
computerIsDark.addEventListener("change", apply);
// Another tab changed it.
window.addEventListener("storage", (event) => event.key === KEY && apply());

export function setTheme(theme: Theme) {
  if (theme === "system") localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, theme);
  apply();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useTheme = () => useSyncExternalStore(subscribe, read);
export const useDark = () => useSyncExternalStore(subscribe, isDark);
