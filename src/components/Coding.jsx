import { coding, links } from "../data/portfolio";
import Section from "./Section";

const logos = {
  Codeforces: "/logos/codeforces.png",
  CodeChef: "/logos/codechef.png",
  LeetCode: "/logos/leetcode.png",
};

const rows = [
  ...coding.platforms.map((p) => ({ ...p, logo: logos[p.name] })),
  { name: "GitHub", figure: "", detail: "code and projects", href: links.github, logo: "/logos/github.png" },
  { name: "Codolio", figure: "", detail: "all profiles in one place", href: links.codolio, logo: "/logos/Codolio.png" },
];

export default function Coding() {
  return (
    <Section stop={9} side="left" num="06" id="coding" title="Problem solving" intro={`${coding.solved}. ${coding.intro}`}>
      <ul className="grid gap-px border border-bone/15 bg-bone/15 sm:grid-cols-2 2xl:grid-cols-3">
        {rows.map((r) => (
          <li key={r.name} className="bg-ink">
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col justify-between gap-6 p-6 transition-colors hover:bg-ink-2"
            >
              <span className="flex items-center justify-between">
                <img src={r.logo} alt="" className="h-10 w-10 rounded-md bg-white object-contain p-1.5" />
                <span className="text-bone-dim transition-transform group-hover:translate-x-1 group-hover:text-ice" aria-hidden="true">→</span>
              </span>
              <span>
                {r.figure && <span className="block font-display text-5xl font-semibold tracking-tight text-ice">{r.figure}</span>}
                <span className="mt-2 block text-lg font-medium">{r.name}</span>
                <span className="block text-sm text-bone-dim">{r.detail}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
