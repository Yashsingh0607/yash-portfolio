import { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { ArrowUpRight } from "lucide-react";
import { projects } from "../data/portfolio";
import Section from "./Section";

// A list of rows. Click a row to open its details.
export default function Projects() {
  const [open, setOpen] = useState(0);
  return (
    <Section stop={6} side="right" num="03" id="projects" title="Projects" intro="Three things I have built, newest first.">
      <ul className="border-t border-bone/15">
        {projects.map((p, i) => {
          const isOpen = open === i;
          return (
            <li key={p.name} className="border-b border-bone/15">
              <h3 className="m-0">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  aria-controls={`proj-${i}`}
                  className="group flex w-full items-baseline gap-4 py-6 text-left md:gap-8"
                >
                  <span className="font-mono text-sm text-ice">{String(i + 1).padStart(2, "0")}</span>
                  <span className={`flex-1 text-3xl font-semibold tracking-[-0.035em] transition-colors group-hover:text-ice md:text-6xl ${isOpen ? "text-ice" : ""}`}>
                    {p.name}
                  </span>
                  <span className="hidden font-mono text-sm text-bone-dim sm:block">{p.date}</span>
                  <span className={`text-xl transition-transform ${isOpen ? "rotate-45" : ""}`} aria-hidden="true">+</span>
                </button>
              </h3>
              {isOpen && (
                <div id={`proj-${i}`} className="grid gap-10 pb-10 pl-0 md:pl-14 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                  <div>
                    <p className="text-xl">{p.summary}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {p.stack.map((s) => (
                        <li key={s} className="rounded-full border border-bone/25 px-3 py-1 font-mono text-xs">
                          {s}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <a
                        href={p.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-ice px-5 py-2.5 text-sm font-medium text-on transition-opacity hover:opacity-85"
                      >
                        <FaGithub size={16} aria-hidden="true" /> View source
                      </a>
                      {p.name === "AdaptiveMusic" && (
                        <a href="#play" className="inline-flex items-center gap-1 text-sm underline decoration-ice underline-offset-4 hover:text-ice">
                          Try a small version <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="leading-7 text-bone-dim">{p.description}</p>
                    <ul className="mt-5 space-y-2.5 text-[15px]">
                      {p.features.map((f) => (
                        <li key={f.text} className="flex gap-3">
                          <span className="mt-2.5 h-1 w-4 shrink-0 bg-ice" aria-hidden="true" />
                          {f.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
