"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export const THEME_STORAGE_KEY = "ict-theme";
const THEME_CHANGE_EVENT = "ict-theme-change";

function subscribeToTheme(callback) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event) => {
    if (!event.key || event.key === THEME_STORAGE_KEY) {
      const nextDark = localStorage.getItem(THEME_STORAGE_KEY) === "dark";
      document.documentElement.classList.toggle("dark", nextDark);
      document.documentElement.style.colorScheme = nextDark ? "dark" : "light";
      callback();
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot() {
  return "light";
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    if (typeof document === "undefined") return;
    const nextTheme = theme === "dark" ? "light" : "dark";
    const isDark = nextTheme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = nextTheme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage failures in restricted browsing modes.
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  return { theme, isDark: theme === "dark", toggleTheme };
}

export default function ThemeToggle({ showLabel = false, className }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Light Mode" : "Dark Mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900",
        showLabel ? "h-9 gap-2 px-3 text-xs font-semibold" : "size-9",
        className
      )}
    >
      {isDark ? (
        <Sun className="size-4 shrink-0 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="size-4 shrink-0" aria-hidden="true" />
      )}
      {showLabel && <span>{label}</span>}
    </button>
  );
}
