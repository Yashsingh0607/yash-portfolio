import { profile } from "../data/portfolio";

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-bone/15 bg-ink/80 px-6 py-8 text-sm text-bone-dim md:px-12">
      <p>© 2026 {profile.name}. Built with React, Vite and three.js.</p>
      <a href="#top" className="font-mono text-xs uppercase tracking-[0.18em] hover:text-ice">
        Back to top ↑
      </a>
    </footer>
  );
}
