import { highlights } from "../data/portfolio";
import Section from "./Section";

export default function About() {
  return (
    <Section stop={5} side="left" num="01" id="about" title="About">
      <div className="grid gap-12 2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="max-w-[60ch] space-y-5 text-xl leading-9">
          <p>
            Hi, I'm Yash. I'm a third-year B.Tech student in Information Technology at GL Bajaj Institute of
            Technology and Management in Greater Noida.
          </p>
          <p className="text-bone-dim">
            I build web apps with Next.js and TypeScript, and security tools in Java. Right now I'm working on
            AdaptiveMusic, a Python recommender that changes its queue as the listener reacts. I like problems
            with clear rules, which is why I spend so much time on DSA.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-px bg-bone/15 border border-bone/15">
          {highlights.map((h) => (
            <li key={h.label} className="bg-ink p-6">
              <p className="font-display text-5xl font-semibold tracking-tight text-ice">{h.value}</p>
              <p className="mt-2 text-sm text-bone-dim">{h.label}</p>
            </li>
          ))}
        </ul>
      </div>

    </Section>
  );
}
