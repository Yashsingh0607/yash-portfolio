// A small browser port of the AdaptiveMusic Milestone 1 ideas:
// short-term session taste, weighted feedback signals, and an explainable ranking
// made of similarity, exploration and a diversity penalty (with a cooldown).
// Everything runs in memory in the visitor's browser. Nothing is sent anywhere.

export const DIMS = ["web", "backend", "security", "ml", "dsa", "product"];

export const DIM_LABELS = {
  web: "Web",
  backend: "Backend",
  security: "Security",
  ml: "ML",
  dsa: "DSA",
  product: "Product",
};

// Same signal names as the AdaptiveMusic feedback model.
export const FEEDBACK = {
  like: 0.6,
  complete: 0.35,
  neutral_skip: -0.1,
  early_skip: -0.35,
  dislike: -0.7,
};

export const CONFIG = {
  learningRate: 0.5,
  explorationWeight: 0.15,
  diversityWeight: 0.25,
  cooldownWindow: 2, // same kind within the last N plays is penalised
  cooldownPenalty: 0.2,
  queueSize: 4,
};

const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const norm = (a) => Math.sqrt(dot(a, a));

export function cosine(a, b) {
  const d = norm(a) * norm(b);
  return d === 0 ? 0 : dot(a, b) / d;
}

export const toVector = (weights) => DIMS.map((d) => weights[d] ?? 0);

export function createSession(moodVector) {
  return { taste: [...moodVector], played: [], disliked: [], log: [] };
}

// A mid-session mood change blends the new mood into what the session has learned.
export function shiftMood(session, moodVector) {
  const taste = session.taste.map((v, i) => 0.5 * v + 0.5 * moodVector[i]);
  return { ...session, taste };
}

export function applyFeedback(session, track, signal, cfg = CONFIG) {
  const weight = FEEDBACK[signal];
  const taste = session.taste.map((v, i) =>
    Math.min(1, Math.max(0, v + cfg.learningRate * weight * track.vec[i]))
  );
  return {
    taste,
    played: [...session.played, track.id],
    disliked: signal === "dislike" ? [...session.disliked, track.id] : session.disliked,
    log: [...session.log, { id: track.id, title: track.title, signal, weight }].slice(-6),
  };
}

export function scoreTrack(session, track, tracks, cfg = CONFIG) {
  const similarity = cosine(session.taste, track.vec);

  const playedTracks = tracks.filter((t) => session.played.includes(t.id));
  const exploration =
    cfg.explorationWeight *
    (playedTracks.length === 0
      ? 0.5
      : 1 - Math.max(...playedTracks.map((t) => cosine(t.vec, track.vec))));

  const last = playedTracks.find((t) => t.id === session.played[session.played.length - 1]);
  const recentKinds = session.played
    .slice(-cfg.cooldownWindow)
    .map((id) => tracks.find((t) => t.id === id)?.kind);
  const cooldown = recentKinds.filter((k) => k === track.kind).length * cfg.cooldownPenalty;
  const diversity = -(
    (last ? cfg.diversityWeight * cosine(last.vec, track.vec) : 0) + cooldown
  );

  return { similarity, exploration, diversity, total: similarity + exploration + diversity };
}

export function rankQueue(session, tracks, cfg = CONFIG) {
  return tracks
    .filter((t) => !session.played.includes(t.id) && !session.disliked.includes(t.id))
    .map((track) => ({ track, parts: scoreTrack(session, track, tracks, cfg) }))
    .sort((a, b) => b.parts.total - a.parts.total);
}

// One plain-language reason, built from whichever part contributed most.
export function explain(parts) {
  if (parts.diversity < -0.3) return "Placed lower to avoid repeating what you just saw";
  if (parts.exploration > 0.1 && parts.similarity < 0.5) return "Shown to widen the mix";
  if (parts.similarity > 0.7) return "Close to what you've liked so far";
  return "A middle-ground match";
}
