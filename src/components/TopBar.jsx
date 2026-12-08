import { useEffect, useRef, useState } from "react";
import { links, profile } from "../data/portfolio";
import ThemeSwitch from "./ThemeSwitch";

export const sections = [
  { id: "about", label: "About" },
  { id: "path", label: "Path" },
  { id: "projects", label: "Projects" },
  { id: "play", label: "Try it" },
  { id: "skills", label: "Skills" },
  { id: "coding", label: "Coding" },
  { id: "certificates", label: "Certs" },
  { id: "contact", label: "Contact" },
];

export default function TopBar() {
  const [active, setActive] = useState("");
  const bar = useRef(null);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-bone/10 bg-ink/60 backdrop-blur-md">
      <div ref={bar} className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ice" aria-hidden="true" />
      <div className="flex items-center justify-between gap-4 px-5 py-3 md:px-10">
        <a href="#top" className="flex items-center gap-2 font-mono text-sm">
          <span className="h-2 w-2 rounded-full bg-ice" aria-hidden="true" />
          <span>yash.vardhan</span>
        </a>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`font-mono text-xs uppercase tracking-[0.18em] transition-colors hover:text-ice ${active === s.id ? "text-ice" : "text-bone-dim"}`}
            >
              {s.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <ThemeSwitch />
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden border border-ice px-3 py-1 font-mono text-xs uppercase tracking-[0.18em] text-ice transition-colors hover:bg-ice hover:text-on sm:block"
          >
            Resume
          </a>
          <a href={links.github} target="_blank" rel="noopener noreferrer" className="hidden font-mono text-xs uppercase tracking-[0.18em] text-bone-dim hover:text-ice md:block">
            GitHub
          </a>
        </div>
      </div>
      <nav aria-label="Sections" className="flex gap-5 overflow-x-auto border-t border-bone/10 px-5 py-2 lg:hidden">
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className={`shrink-0 font-mono text-[11px] uppercase tracking-[0.15em] ${active === s.id ? "text-ice" : "text-bone-dim"}`}>
            {s.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
