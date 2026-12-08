import { certificates } from "../data/portfolio";
import Section from "./Section";

export default function Certificates() {
  return (
    <Section stop={10} side="right" num="07" id="certificates" title="Certificates" intro="NPTEL courses. Click one to open the PDF.">
      <ul className="grid gap-6 sm:grid-cols-2">
        {certificates.map((c) => (
          <li key={c.title}>
            <a href={c.pdf} target="_blank" rel="noopener noreferrer" className="group block">
              <div className="overflow-hidden border border-bone/15 bg-ink-2">
                <img
                  src={c.image}
                  alt={`${c.title} certificate`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-4 text-lg font-medium leading-snug group-hover:text-ice">{c.title}</p>
              <p className="mt-1 text-sm text-bone-dim">
                {c.issuer} · {c.term}
                {c.note ? ` · ${c.note}` : ""}
              </p>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
