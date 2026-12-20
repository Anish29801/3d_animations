"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "gallery-studio-theme";
const CHANGE_EVENT = "gallery-theme-change";

function applyDocumentTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const handleSystemChange = (event: MediaQueryListEvent) => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (stored !== "dark" && stored !== "light") {
      applyDocumentTheme(event.matches);
    }
    onStoreChange();
  };

  const handleNotify = () => onStoreChange();

  media.addEventListener("change", handleSystemChange);
  window.addEventListener(CHANGE_EVENT, handleNotify);
  window.addEventListener("storage", handleNotify);

  return () => {
    media.removeEventListener("change", handleSystemChange);
    window.removeEventListener(CHANGE_EVENT, handleNotify);
    window.removeEventListener("storage", handleNotify);
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    applyDocumentTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Storage can be unavailable in private browsing; the theme still applies.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="group relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-xs transition-colors hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
    >
      <Moon
        size={15}
        strokeWidth={1.9}
        aria-hidden="true"
        className="absolute rotate-0 scale-100 transition-all duration-300 ease-out group-hover:-rotate-12 motion-reduce:transition-none dark:-rotate-90 dark:scale-0"
      />
      <Sun
        size={15}
        strokeWidth={1.9}
        aria-hidden="true"
        className="absolute rotate-90 scale-0 transition-all duration-300 ease-out group-hover:rotate-12 motion-reduce:transition-none dark:rotate-0 dark:scale-100"
      />
    </button>
  );
}
