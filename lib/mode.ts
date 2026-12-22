export type Mode = "light" | "dark" | "system";

export const MODE_STORAGE_KEY = "mode";

/**
 * Runs in <head> before first paint so the page never flashes the wrong mode, and
 * records the saved choice (light, dark or system) for the header's mode switch.
 * Keep it dependency-free and in sync with `applyMode` below.
 */
export const modeScript = `(function(){try{var d=document.documentElement,c=localStorage.getItem("${MODE_STORAGE_KEY}"),t=c;if(t!=="light"&&t!=="dark"){c="system";t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.setAttribute("data-mode",t);d.setAttribute("data-mode-choice",c)}catch(e){}})()`;

export function readMode(): Mode {
  try {
    const stored = localStorage.getItem(MODE_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function applyMode(mode: Mode) {
  const resolved =
    mode === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : mode;
  document.documentElement.setAttribute("data-mode", resolved);
  // The choice itself (light, dark or system), which the header's switch shows
  // before the page's script runs.
  document.documentElement.setAttribute("data-mode-choice", mode);
}

/**
 * Applies a mode the reader chose (or the system changed) with every CSS transition
 * off for that frame, so the whole page changes at once. Controls that fade their
 * colours on hover would otherwise trail the rest by their transition and flicker.
 * next-themes' `disableTransitionOnChange` does the same.
 */
export function switchMode(mode: Mode) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  applyMode(mode);
  // Reading a style makes the browser apply the new colours now, while transitions are off.
  void getComputedStyle(document.body).opacity;
  setTimeout(() => style.remove(), 1);
}
