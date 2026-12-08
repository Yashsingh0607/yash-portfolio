import { skills } from "../data/portfolio";
import Section from "./Section";

export default function Skills() {
  return (
    <Section stop={8} side="right" num="05" id="skills" title="Skills">
      <div className="divide-y divide-bone/15 border-y border-bone/15">
        {skills.map((g) => (
          <div key={g.group} className="grid gap-4 py-6 md:grid-cols-[14rem_minmax(0,1fr)]">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ice">{g.group}</h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 font-display text-2xl font-medium tracking-tight md:text-3xl">
              {g.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
