import { useEffect, useRef } from "react";

// A small readout fixed in the bottom-left corner on every part of the page, so the hero, the path
// and the sections read as one continuous trip: 03 / projects.
const parts = [
  ["top", "intro"],
  ["about", "about"],
  ["path", "shortest path"],
  ["projects", "projects"],
  ["play", "try it"],
  ["skills", "skills"],
  ["coding", "problem solving"],
  ["certificates", "certificates"],
  ["contact", "contact"],
];

export default function Hud() {
  const out = useRef(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const line = window.innerHeight * 0.5;
      let at = 0;
      parts.forEach(([id], i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) at = i;
      });
      if (out.current) out.current.textContent = `${String(at).padStart(2, "0")} / ${parts[at][1]}`;
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <p className="pointer-events-none fixed bottom-5 left-6 z-30 hidden font-mono text-[11px] uppercase tracking-[0.25em] text-bone-dim lg:block" aria-hidden="true">
      yash.portfolio · <span ref={out} className="text-ice" />
    </p>
  );
}
