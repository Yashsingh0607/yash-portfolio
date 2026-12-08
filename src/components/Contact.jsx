import { useState } from "react";
import { links, profile } from "../data/portfolio";
import Section from "./Section";

const row = "flex justify-between gap-4 border-b border-bone/15 py-3";
const field = "mt-1 w-full border border-bone/25 bg-transparent px-4 py-2.5 focus:border-ice focus:outline-none";

export default function Contact() {
  const [subject, setSubject] = useState("Hello from your portfolio");
  const [body, setBody] = useState("");
  const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <Section stop={11} side="left" num="08" id="contact" title="Say hello">
      <a href={`mailto:${profile.email}`} className="mb-14 block break-all font-display text-3xl font-semibold tracking-[-0.04em] transition-colors hover:text-ice md:text-6xl">
        {profile.email}
      </a>
      <div className="grid gap-10 md:grid-cols-2">
        <dl>
          <div className={row}>
            <dt className="text-bone-dim">Email</dt>
            <dd>
              <a href={`mailto:${profile.email}`} className="hover:text-ice">
                {profile.email}
              </a>
            </dd>
          </div>
          <div className={row}>
            <dt className="text-bone-dim">Phone</dt>
            <dd>
              <a href={profile.phoneHref} className="hover:text-ice">
                {profile.phone}
              </a>
            </dd>
          </div>
          <div className={row}>
            <dt className="text-bone-dim">LinkedIn</dt>
            <dd>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-ice">
                Yash Vardhan Singh
              </a>
            </dd>
          </div>
          <div className={row}>
            <dt className="text-bone-dim">GitHub</dt>
            <dd>
              <a href={links.github} target="_blank" rel="noopener noreferrer" className="hover:text-ice">
                Yashsingh0607
              </a>
            </dd>
          </div>
          <div className={row}>
            <dt className="text-bone-dim">Resume</dt>
            <dd>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="hover:text-ice">
                Open PDF
              </a>
            </dd>
          </div>
        </dl>

        <div>
          <label className="block text-sm text-bone-dim" htmlFor="c-subject">
            Subject
          </label>
          <input id="c-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={field} />
          <label className="mt-4 block text-sm text-bone-dim" htmlFor="c-body">
            Message
          </label>
          <textarea id="c-body" rows={5} value={body} onChange={(e) => setBody(e.target.value)} className={field} />
          <a
            href={href}
            className="mt-5 inline-block rounded-full bg-ice px-6 py-3 text-sm font-medium text-on transition-opacity hover:opacity-85"
          >
            Open in your mail app
          </a>
        </div>
      </div>
    </Section>
  );
}
