import { useEffect, useRef } from "react";
import { createRoom } from "../lib/room";
import { worldState } from "../lib/worldState";

// One fixed 3D canvas behind the text panels. The camera flies from scene to scene as each section
// ([data-stop]) passes the middle of the screen. It sleeps while the hero or the path section covers it.
export default function World() {
  const stage = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.world = "on";
    const room = createRoom(stage.current);
    const pointer = { x: 0, y: 0 };
    let cur = 0;
    let raf = 0;
    let last = performance.now();

    const targetU = () => {
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const pts = [];
      document.querySelectorAll("[data-stop]").forEach((el) => {
        const r = el.getBoundingClientRect();
        pts.push({ y: r.top + sy + r.height / 2 - vh / 2, u: Number(el.dataset.stop) });
      });
      const clean = [];
      pts.forEach((p) => {
        if (!clean.length || p.y > clean[clean.length - 1].y) clean.push(p);
      });
      if (!clean.length) return 5;
      if (sy <= clean[0].y) return clean[0].u;
      for (let i = 0; i < clean.length - 1; i++) {
        const a = clean[i];
        const b = clean[i + 1];
        if (sy <= b.y) return a.u + (b.u - a.u) * ((sy - a.y) / (b.y - a.y));
      }
      return clean[clean.length - 1].u;
    };

    // true while the opaque path section fills the screen
    const covered = () => {
      const p = document.getElementById("path");
      if (!p) return false;
      const r = p.getBoundingClientRect();
      const m = window.innerHeight * 0.3;
      return r.top <= -m && r.bottom >= window.innerHeight + m;
    };

    const resize = () => {
      const r = stage.current.getBoundingClientRect();
      room.resize(r.width, r.height);
    };
    const onPointer = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cur += (targetU() - cur) * (1 - Math.exp(-dt * 7));
      worldState.u = cur;
      if (covered()) return;
      room.render(cur, now / 1000, pointer);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(stage.current);
    resize();
    cur = targetU();
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      delete document.documentElement.dataset.world;
      room.dispose();
    };
  }, []);

  return <div ref={stage} className="fixed inset-0 z-0" aria-hidden="true" />;
}
