"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

function readTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

// Light/dark switch. The initial theme is applied before first paint by the inline script in
// app/layout.tsx (saved choice, else the system setting); this button flips it and saves the choice.
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label =
    next === "dark" ? "Switch to dark mode / 切換深色模式" : "Switch to light mode / 切換淺色模式";

  return (
    <button
      type="button"
      onClick={() => {
        setTheme(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Storage can be unavailable (e.g. private mode); the switch still applies for this visit.
        }
      }}
      aria-label={label}
      title={label}
      className={`theme-toggle size-9 shrink-0 ${className}`}
    >
      {theme === "dark" ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : (
        <Moon className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}
