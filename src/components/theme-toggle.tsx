"use client";

import { useEffect, useState } from "react";
import { btnGhost, btnOnGraphite } from "@/components/styles";

const KEY = "traceweek-theme";

export function ThemeToggle({ tone = "paper" }: { tone?: "paper" | "graphite" }) {
  const [theme, setTheme] = useState<"light" | "dark" | "unknown">("unknown");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  const label = theme === "unknown" ? "Theme" : theme === "dark" ? "Graphite mist" : "Night rail";

  return (
    <button type="button" className={tone === "graphite" ? btnOnGraphite : btnGhost} onClick={toggle} aria-pressed={theme === "dark"}>
      {label}
    </button>
  );
}
