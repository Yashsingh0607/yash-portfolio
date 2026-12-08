import { useEffect, useState } from "react";

const themes = [
  { id: "crimson", label: "Crimson", color: "#ff4a43", bg: "#120a0c" },
  { id: "lime", label: "Lime", color: "#c8f23a", bg: "#0a0c0b" },
  { id: "violet", label: "Violet", color: "#ff7ab6", bg: "#0f0b18" },
  { id: "gold", label: "Gold", color: "#e6c068", bg: "#0c0c0d" },
];

// Four colour themes. The choice is remembered in this browser.
export default function ThemeSwitch() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "crimson");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved && themes.some((t) => t.id === saved)) setTheme(saved);
    } catch {
      /* storage can be blocked */
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Colour theme">
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTheme(t.id)}
          aria-label={`${t.label} theme`}
          aria-pressed={theme === t.id}
          title={t.label}
          className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${theme === t.id ? "border-ice" : "border-bone/25"}`}
          style={{ background: `linear-gradient(135deg, ${t.bg} 50%, ${t.color} 50%)` }}
        />
      ))}
    </div>
  );
}
