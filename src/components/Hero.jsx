import { links, profile } from "../data/portfolio";

const words = ["Java", "DSA", "Next.js", "TypeScript", "Python", "Security", "Recommenders", "Spring Boot", "AI"];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-24">
      <div className="relative flex min-h-svh items-center px-6 pb-10 pt-8 md:px-12">
        <div className="relative z-10 lg:max-w-[50%]">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ice">Portfolio · 2026</p>
          <h1 className="mt-5 text-[clamp(3rem,6.2vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.05em]">
            I build things
            <br />
            that <span className="text-ice">learn</span>,
            <br />
            and things that
            <br />
            <span className="outline-num">protect.</span>
          </h1>
          <p className="mt-8 max-w-[44ch] text-lg text-bone-dim md:text-xl">
            I'm Yash, a third-year IT student in {profile.location.split(",")[0]}. Web apps, security tools in
            Java, and AdaptiveMusic, a recommender that adapts while you listen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-medium">
            <a href="#projects" className="rounded-full bg-ice px-6 py-3 text-on transition-opacity hover:opacity-85">
              See my work
            </a>
            <a href={`mailto:${profile.email}`} className="rounded-full border border-bone/30 px-6 py-3 transition-colors hover:border-ice hover:text-ice">
              Email me
            </a>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("portfolio:play"))}
              className="rounded-full border border-ice px-6 py-3 text-ice transition-colors hover:bg-ice hover:text-on"
            >
              ▶ Play motivation
            </button>
            <a href={links.github} target="_blank" rel="noopener noreferrer" className="rounded-full border border-bone/30 px-6 py-3 transition-colors hover:border-ice hover:text-ice">
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border-y border-bone/15 py-4" aria-hidden="true">
        <div className="marquee">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0 items-center gap-8 pr-8 font-display text-2xl font-medium tracking-tight">
              {words.map((w) => (
                <li key={w} className="flex items-center gap-8">
                  {w}
                  <span className="text-ice">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
