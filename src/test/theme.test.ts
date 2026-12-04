import { beforeEach, describe, expect, it } from "vitest";

import { applyTheme, isDarkMode, readStoredTheme } from "@/lib/theme";

describe("Theme switch", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("starts on the off-white light theme when nothing was chosen", () => {
    expect(readStoredTheme()).toBeNull();
    expect(isDarkMode()).toBe(false);
  });

  it("turns the site dark and remembers it", () => {
    applyTheme("dark");
    expect(isDarkMode()).toBe(true);
    expect(readStoredTheme()).toBe("dark");
  });

  it("goes back to light and remembers that too", () => {
    applyTheme("dark");
    applyTheme("light");
    expect(isDarkMode()).toBe(false);
    expect(readStoredTheme()).toBe("light");
  });
});
