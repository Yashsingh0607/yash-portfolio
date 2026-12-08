import { useEffect, useRef, useState } from "react";
import { ExternalLink, ListMusic, Pause, Play, SkipForward } from "lucide-react";
import { playlist } from "../data/playlist";
import { music } from "../lib/music";

// Plays the songs in src/data/playlist.js inside the page, using YouTube's player API with a
// hidden player (so it is audio only, nothing to install, no new tab). While a song plays the 3D
// scene reacts: the hero orb pulses.
// YouTube's script is only loaded when you press play for the first time.

let apiPromise = null;
function loadYouTube() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (previous) previous();
        resolve(window.YT);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      s.onerror = () => {
        apiPromise = null;
        resolve(null);
      };
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

const playable = playlist.filter((s) => s.id).length;

export default function MusicPlayer() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const holder = useRef(null);
  const player = useRef(null);
  const index = useRef(0);
  const failures = useRef(0);
  const song = playlist[i];

  useEffect(() => {
    music.playing = playing;
    document.documentElement.dataset.music = playing ? "on" : "off";
    return () => {
      music.playing = false;
      document.documentElement.dataset.music = "off";
    };
  }, [playing]);

  useEffect(
    () => () => {
      if (player.current && player.current.destroy) player.current.destroy();
      player.current = null;
    },
    []
  );

  // The next song that has an id (the ones without one only open a search).
  const nextIndex = (from) => {
    for (let step = 1; step <= playlist.length; step++) {
      const n = (from + step) % playlist.length;
      if (playlist[n].id) return n;
    }
    return from;
  };

  const go = (n) => {
    index.current = n;
    setI(n);
    const s = playlist[n];
    const p = player.current;
    if (!p || !p.loadVideoById) return;
    if (s.id) p.loadVideoById(s.id);
    else {
      p.pauseVideo();
      setPlaying(false);
    }
  };

  const onError = () => {
    failures.current += 1;
    const bad = playlist[index.current];
    if (failures.current >= playable) {
      setPlaying(false);
      setNote("YouTube would not play these songs here. Check your connection.");
      return;
    }
    setNote(`${bad.title} cannot play inside a page, skipping.`);
    go(nextIndex(index.current));
  };

  const start = async () => {
    setNote("Loading player...");
    const YT = await loadYouTube();
    if (!YT) {
      setNote("Could not reach YouTube. Check your connection.");
      return;
    }
    setNote("");
    player.current = new YT.Player(holder.current, {
      width: 200,
      height: 200,
      videoId: playlist[index.current].id,
      playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1, origin: window.location.origin },
      events: {
        onReady: (e) => e.target.playVideo(),
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) {
            failures.current = 0;
            setNote("");
            setPlaying(true);
          } else if (e.data === YT.PlayerState.PAUSED) setPlaying(false);
          else if (e.data === YT.PlayerState.ENDED) go(nextIndex(index.current));
        },
        onError,
      },
    });
  };

  // The hero's "Play motivation" button asks the player to start with the first song.
  const startRef = useRef(null);
  useEffect(() => {
    startRef.current = () => {
      if (!player.current) start();
      else if (!playing) player.current.playVideo();
    };
  });
  useEffect(() => {
    const on = () => startRef.current();
    window.addEventListener("portfolio:play", on);
    return () => window.removeEventListener("portfolio:play", on);
  }, []);

  const toggle = () => {
    setNote("");
    if (!song.id) {
      window.open(song.url, "_blank", "noopener,noreferrer");
      return;
    }
    const p = player.current;
    if (!p) {
      start();
    } else if (playing) p.pauseVideo();
    else p.playVideo();
  };

  const pick = (n) => {
    setNote("");
    index.current = n;
    setI(n);
    if (!player.current) start();
    else go(n);
  };

  const next = () => {
    setNote("");
    go((index.current + 1) % playlist.length);
  };

  return (
    <>
    <div className="fixed bottom-3 right-3 z-40 max-w-[calc(100vw-1.5rem)] border border-bone/20 bg-ink/80 font-mono backdrop-blur-md lg:bottom-5 lg:right-5 lg:max-w-[21rem]">
      {/* thin ice line along the top that lights up while a song plays */}
      <div className={`h-px w-full bg-ice transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-25"}`} aria-hidden="true" />
      <div className="flex items-center gap-2 py-1 pl-2.5 pr-1">
        <span className={`eq ${playing ? "" : "opacity-40"}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <p className="hidden min-w-0 leading-tight sm:block" aria-live="polite">
          <span className="block text-[9px] uppercase tracking-[0.2em] text-ice">
            {playing ? "// playing" : "// idle"}
          </span>
          <span className="block truncate text-xs text-bone">
            {song.title}
            {song.artist ? <span className="text-bone-dim"> / {song.artist}</span> : null}
          </span>
        </p>
        <button
          type="button"
          onClick={toggle}
          aria-label={song.id ? (playing ? "Pause" : "Play") : `Search ${song.title} on YouTube`}
          className="flex h-8 w-8 shrink-0 items-center justify-center border border-ice text-ice transition-colors hover:bg-ice hover:text-on"
        >
          {song.id ? (
            playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />
          ) : (
            <ExternalLink size={13} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Show playlist"
          aria-expanded={open}
          className={`flex h-8 w-8 shrink-0 items-center justify-center transition-colors hover:text-ice ${open ? "text-ice" : "text-bone-dim"}`}
        >
          <ListMusic size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next song"
          className="flex h-8 w-8 shrink-0 items-center justify-center text-bone-dim transition-colors hover:text-ice"
        >
          <SkipForward size={14} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <ul className="max-h-[50vh] overflow-y-auto border-t border-bone/15 py-1">
          {playlist.map((s, n) => (
            <li key={s.title + n}>
              <button
                type="button"
                onClick={() => pick(n)}
                className={`flex w-full items-center justify-between gap-3 px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-bone/10 ${n === i ? "text-ice" : "text-bone"}`}
              >
                <span className="min-w-0 truncate">
                  {s.title} <span className="text-bone-dim">/ {s.artist}</span>
                </span>
                <span className="shrink-0 text-[9px] uppercase tracking-wider text-bone-dim">{s.lang}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="px-2.5 pb-1.5 text-[11px] text-ice">{note}</p>}
    </div>
    {/* the hidden YouTube player lives here, off screen */}
    <div className="pointer-events-none fixed -left-[9999px] top-0 h-[200px] w-[200px]" aria-hidden="true">
      <div ref={holder} />
    </div>
    </>
  );
}
