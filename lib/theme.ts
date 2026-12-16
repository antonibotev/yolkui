export type Theme = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme, and
 * records the saved choice (light, dark or system) for the header's theme switch.
 * Keep it dependency-free and in sync with `applyTheme` below.
 */
export const themeScript = `(function(){try{var d=document.documentElement,c=localStorage.getItem("${THEME_STORAGE_KEY}"),t=c;if(t!=="light"&&t!=="dark"){c="system";t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.setAttribute("data-theme",t);d.setAttribute("data-theme-choice",c)}catch(e){}})()`;

export function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(theme: Theme) {
  const resolved =
    theme === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  document.documentElement.setAttribute("data-theme", resolved);
  // The choice itself (light, dark or system), which the header's switch shows
  // before the page's script runs.
  document.documentElement.setAttribute("data-theme-choice", theme);
}

/**
 * Applies a theme the reader chose (or the system changed) with every CSS transition
 * off for that frame, so the whole page changes at once. Controls that fade their
 * colours on hover would otherwise trail the rest by their transition and flicker.
 * next-themes' `disableTransitionOnChange` does the same.
 */
export function switchTheme(theme: Theme) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  applyTheme(theme);
  // Reading a style makes the browser apply the new colours now, while transitions are off.
  void getComputedStyle(document.body).opacity;
  setTimeout(() => style.remove(), 1);
}
