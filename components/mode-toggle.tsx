"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  MODE_STORAGE_KEY,
  applyMode,
  readMode,
  switchMode,
  type Mode,
} from "@/lib/mode";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    if (readMode() === "system") switchMode("system");
  };
  media.addEventListener("change", onSystemChange);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onSystemChange);
  };
}

function setMode(mode: Mode) {
  try {
    if (mode === "system") localStorage.removeItem(MODE_STORAGE_KEY);
    else localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {}
  switchMode(mode);
  listeners.forEach((listener) => listener());
}

const options: { value: Mode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

/** The saved mode and a setter, for a mode picker in another shape (a menu). */
export function useMode() {
  const mode = useSyncExternalStore(subscribe, readMode, () => "system" as Mode);
  useLayoutEffect(() => {
    applyMode(readMode());
  }, []);
  return [mode, setMode] as const;
}

export function ModeToggle() {
  const mode = useSyncExternalStore(subscribe, readMode, () => "system");

  // React's dev-mode remount resets <html> attributes; re-apply. No-op in production.
  useLayoutEffect(() => {
    applyMode(readMode());
  }, []);

  return (
    <SegmentedControl
      size="sm"
      aria-label="Mode"
      value={mode}
      onValueChange={(value) => setMode(value as Mode)}
    >
      {options.map((option) => (
        <SegmentedControlItem key={option.value} value={option.value}>
          {option.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
