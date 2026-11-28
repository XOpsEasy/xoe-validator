// The light and the dark theme. index.html sets data-theme on <html> before
// the first paint; here the reader changes it, and the choice is kept.
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "theme";
const listeners = new Set<() => void>();

const current = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const apply = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((notify) => notify());
};

/** The theme the reader chose, or undefined: then the system decides. */
const stored = (): string | null => {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked; the theme then lasts until the page closes.
    return null;
  }
};

export const setTheme = (theme: Theme) => {
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
    // See stored().
  }
  apply(theme);
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  // Follow the system for as long as the reader made no choice.
  const onSystem = () => {
    if (!stored()) apply(system.matches ? "dark" : "light");
  };
  system.addEventListener("change", onSystem);
  return () => {
    listeners.delete(onChange);
    system.removeEventListener("change", onSystem);
  };
};

// The build knows no theme: it renders the light one, the browser corrects it.
export const useTheme = (): Theme =>
  useSyncExternalStore(subscribe, current, () => "light");
