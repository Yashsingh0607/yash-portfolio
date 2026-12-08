import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, RotateCcw, SkipForward, ThumbsDown } from "lucide-react";
import { moods, tracks } from "../data/tracks";
import {
  CONFIG,
  DIMS,
  DIM_LABELS,
  FEEDBACK,
  applyFeedback,
  createSession,
  explain,
  rankQueue,
  shiftMood,
  toVector,
} from "../lib/adaptive";
import Section from "./Section";

const browsing = toVector({ web: 0.4, backend: 0.4, security: 0.4, ml: 0.4, dsa: 0.4, product: 0.4 });

const signalCopy = {
  like: "Liked",
  complete: "Finished",
  neutral_skip: "Skipped",
  early_skip: "Skipped quickly",
  dislike: "Rejected",
};

const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(2)}`;

const action =
  "inline-flex items-center gap-2 rounded-sm border px-5 py-2.5 text-sm font-medium transition-colors";

function Part({ label, value, tone }) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-xs text-bone-dim">
        <span>{label}</span>
        <span className="tabular-nums text-bone/80">{label === "Similarity" ? value.toFixed(2) : signed(value)}</span>
      </div>
      <div className="mt-1 h-1 rounded-sm bg-bone/15">
        <div
          className={`h-full rounded-sm motion-safe:transition-[width] motion-safe:duration-500 ${tone}`}
          style={{ width: `${Math.min(100, Math.abs(value) * 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function Demo() {
  const [mood, setMood] = useState(null);
  const [session, setSession] = useState(() => createSession(browsing));
  const shownAt = useRef(0);

  const ranked = useMemo(() => rankQueue(session, tracks), [session]);
  const current = ranked[0];
  const upNext = ranked.slice(1, 1 + CONFIG.queueSize);
  const currentId = current?.track.id;

  useEffect(() => {
    shownAt.current = Date.now();
  }, [currentId]);

  const react = (signal) => {
    if (current) setSession((s) => applyFeedback(s, current.track, signal));
  };
  // Leaving within a few seconds counts as a stronger negative than a considered skip.
  const skip = () => react(Date.now() - shownAt.current < 4000 ? "early_skip" : "neutral_skip");

  const pickMood = (m) => {
    setMood(m.id);
    const vec = toVector(m.weights);
    setSession((s) => (s.played.length === 0 ? createSession(vec) : shiftMood(s, vec)));
  };
  const reset = () => {
    setMood(null);
    setSession(createSession(browsing));
  };

  const last = session.log[session.log.length - 1];
  const href = current?.track.href;

  return (
    <Section stop={7} side="left" num="04" id="play"
      title="Try AdaptiveMusic"
      intro="A small version of my recommender, running on my own work. Pick what you are here for, then like, skip or reject. The queue re-ranks as you go. It runs only in your browser."
    >
      <div className="border border-bone/15 bg-ink-2/60 p-5 md:p-8">
        <div role="group" aria-label="What are you here for?">
          <p className="mb-2 text-sm text-bone-dim">Right now I am…</p>
          <ul className="flex flex-wrap gap-2">
            {moods.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => pickMood(m)}
                  aria-pressed={mood === m.id}
                  className={`rounded-sm border px-4 py-2 text-sm transition-colors ${
                    mood === m.id ? "border-ice bg-ice/15 text-ice" : "border-bone/25 hover:border-ice/60"
                  }`}
                >
                  {m.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 grid gap-8 2xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="rounded-sm border border-ice/30 bg-ink/60 p-6" aria-live="polite">
            {current ? (
              <>
                <p className="text-sm text-bone-dim">
                  Now playing · <span className="text-ice">{current.track.kind}</span>
                </p>
                <h3 className="mt-1 text-3xl font-semibold leading-tight">{current.track.title}</h3>
                <p className="text-bone/80">{current.track.line}</p>
                <p className="mt-3 text-[15px] leading-7 text-bone-dim">{current.track.detail}</p>
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-3 inline-block text-sm underline decoration-ice underline-offset-4 hover:text-ice"
                >
                  {current.track.cta}
                </a>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => react("like")} className={`${action} border-ice/60 bg-ice/10 text-ice hover:bg-ice/20`}>
                    <Heart size={16} aria-hidden="true" /> Like
                  </button>
                  <button type="button" onClick={skip} className={`${action} border-bone/25 hover:border-bone/60`}>
                    <SkipForward size={16} aria-hidden="true" /> Skip
                  </button>
                  <button type="button" onClick={() => react("dislike")} className={`${action} border-bone/25 hover:border-ice hover:text-ice`}>
                    <ThumbsDown size={16} aria-hidden="true" /> Not for me
                  </button>
                </div>
              </>
            ) : (
              <p className="text-2xl font-semibold">That is the whole queue. Everything is also listed on this page.</p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-bone/15 pt-3 text-sm text-bone-dim">
              <p>
                {last
                  ? `${signalCopy[last.signal]} "${last.title}" (${signed(last.weight)})`
                  : "No feedback yet. Your first click starts the learning."}
              </p>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 hover:text-ice">
                <RotateCcw size={14} aria-hidden="true" /> Start over
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold">Up next</h3>
              {upNext.length === 0 ? (
                <p className="mt-2 text-sm text-bone-dim">Nothing else is queued.</p>
              ) : (
                <ol className="mt-3 space-y-3">
                  {upNext.map(({ track, parts }) => (
                    <li key={track.id} className="rounded-sm border border-bone/15 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-medium">{track.title}</p>
                        <p className="shrink-0 text-xs text-bone-dim">{track.kind}</p>
                      </div>
                      <p className="text-xs text-bone-dim">{explain(parts)}</p>
                      <div className="mt-2 grid grid-cols-3 gap-3">
                        <Part label="Similarity" value={parts.similarity} tone="bg-ice" />
                        <Part label="Exploration" value={parts.exploration} tone="bg-steel" />
                        <Part label="Diversity" value={parts.diversity} tone="bg-ice" />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div>
              <h3 className="text-xl font-semibold">What it has learned</h3>
              <ul className="mt-3 space-y-2">
                {DIMS.map((d, i) => (
                  <li key={d} className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-3 text-sm">
                    <span className="text-bone-dim">{DIM_LABELS[d]}</span>
                    <span className="h-1.5 rounded-sm bg-bone/15">
                      <span
                        className="block h-full rounded-sm bg-ice motion-safe:transition-[width] motion-safe:duration-500"
                        style={{ width: `${Math.round(session.taste[i] * 100)}%` }}
                      />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-bone-dim">
                Weights: like {signed(FEEDBACK.like)}, skip {signed(FEEDBACK.neutral_skip)}, quick skip{" "}
                {signed(FEEDBACK.early_skip)}, reject {signed(FEEDBACK.dislike)}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
