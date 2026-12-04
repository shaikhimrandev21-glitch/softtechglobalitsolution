export type Theme = "light" | "dark";

const KEY = "theme";

/** Theme saved on this device, or null when the visitor has never chosen one. */
export function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

/** Switch the whole site and remember the choice for the next visit. */
export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable (e.g. private mode) — the switch still works for this visit */
  }
}

/** Whether the site is currently showing the dark theme. */
export function isDarkMode(): boolean {
  return document.documentElement.classList.contains("dark");
}
