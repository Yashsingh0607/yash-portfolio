import { useEffect, useRef, useState } from "react";
import { journey } from "../data/portfolio";
import { canUseWebGL } from "../lib/webgl";

// "Shortest path": the 3D network from the graph version, now inside one section of the page.
// Scrolling through this section walks a red path across nine nodes (the first nine journey entries).
const nodes = journey.slice(0, 9);
const pad = (n) => String(n).padStart(2, "0");
const SCREENS = 6; // how many screens of scrolling the traversal takes

export default function Path() {
  const wrap = useRef(null);
  const box = useRef(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const [ok] = useState(() => canUseWebGL() && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // 0 .. nodes.length-1 from how far you have scrolled through this section
  const progress = () => {
    const el = wrap.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const span = Math.max(1, r.height - window.innerHeight);
    return Math.min(1, Math.max(0, -r.top / span)) * (nodes.length - 1);
  };

  useEffect(() => {
    if (!ok || !wrap.current) return undefined;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "50% 0px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [ok]);

  useEffect(() => {
    if (!ok || !live || !box.current) return undefined;
    let cancelled = false;
    let raf = 0;
    let scene = null;
    let ro = null;
    const pointer = { x: 0, y: 0 };
    const onPointer = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    import("../variants/graph.js")
      .then((mod) => {
        if (cancelled) return;
        scene = mod.create(box.current);
        const resize = () => scene.resize(box.current.clientWidth, box.current.clientHeight);
        ro = new ResizeObserver(resize);
        ro.observe(box.current);
        resize();
        let cur = progress();
        let last = performance.now();
        const frame = (now) => {
          raf = requestAnimationFrame(frame);
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const target = progress();
          cur += (target - cur) * (1 - Math.exp(-dt * 6));
          setActive((a) => (a === Math.round(cur) ? a : Math.round(cur)));
          scene.render(cur, now / 1000, pointer);
        };
        raf = requestAnimationFrame(frame);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      if (scene) scene.dispose();
    };
  }, [ok, live]);

  const go = (i) => {
    const r = wrap.current.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + r.top + (i / (nodes.length - 1)) * span, behavior: "smooth" });
  };

  // No WebGL or reduced motion: a plain, readable list
  if (!ok) {
    return (
      <section id="path" className="scroll-mt-20 border-t border-bone/10 bg-ink px-6 py-20 md:px-12 md:py-32">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-5xl font-semibold tracking-[-0.04em] md:text-7xl">Shortest path</h2>
          <ol className="mt-12 space-y-8">
            {nodes.map((n, i) => (
              <li key={n.title}>
                <p className="font-mono text-xs text-ice">{pad(i + 1)} · {n.when}</p>
                <p className="text-xl font-medium">{n.title}</p>
                <p className="text-bone-dim">{n.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const n = nodes[active];
  return (
    <section id="path" ref={wrap} className="path-fade relative z-20 scroll-mt-16" style={{ height: `${SCREENS * 100}vh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={box} className="absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 px-6 pt-24 md:px-12">
          <div className="mx-auto max-w-[88rem]">
            <div className="stop-panel path-head" data-side="left">
              <p className="mb-3 font-mono text-sm text-ice">/ 02</p>
              <h2 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">Shortest path</h2>
              <p className="mt-4 max-w-[56ch] text-lg text-bone-dim">Keep scrolling. The red line walks from my first day of B.Tech to what I'm building now.</p>
            </div>
          </div>
        </div>
        <div key={active} className="absolute bottom-16 left-6 right-6 md:bottom-20 md:left-12 md:right-auto md:max-w-[30rem]">
          <div className="stop-panel path-step" data-side="left">
            <p className="flex items-center gap-3 font-mono text-xs tracking-wider text-ice">
              <span>{pad(active + 1)} / {pad(nodes.length)}</span>
              <span className="h-px w-10 bg-ice/60" aria-hidden="true" />
              <span className="uppercase">{n.when}</span>
            </p>
            <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.03em] md:text-3xl">{n.title}</h3>
            <p className="mt-2 text-bone-dim">{n.detail}</p>
          </div>
        </div>
        <nav aria-label="Path steps" className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          {nodes.map((s, i) => (
            <button key={s.title} type="button" onClick={() => go(i)} aria-label={s.title} aria-current={i === active} className="group flex h-4 w-4 items-center justify-center">
              <span className={`block rounded-full transition-all ${i === active ? "h-2.5 w-2.5 bg-ice" : "h-1.5 w-1.5 bg-bone/35 group-hover:bg-bone/70"}`} />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
