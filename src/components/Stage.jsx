import { useEffect, useRef } from "react";
import { createAvatar } from "../lib/avatar";
import { canUseWebGL } from "../lib/webgl";

// The fixed 3D canvas. On wide screens it fills the right side; on phones it sits behind the content.
// Scrolling moves the camera around the avatar: one camera stop per section (see STOPS in lib/avatar.js).
// The avatar belongs to the hero. Scrolling past it circles the camera, then the whole canvas fades out
// and the red-style 3D world (World.jsx) takes over for the sections below.
function heroU() {
  return Math.min(2, (window.scrollY / Math.max(1, window.innerHeight)) * 2.2);
}

export default function Stage() {
  const box = useRef(null);
  const wrap = useRef(null);

  useEffect(() => {
    const el = box.current;
    if (!el || !canUseWebGL()) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.dataset.stage = "on";
    const world = createAvatar(el);
    const size = () => world.resize(el.clientWidth, el.clientHeight);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);

    const pointer = { x: 0, y: 0 };
    const move = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move);

    let cur = heroU();
    let raf = 0;
    let lastNow = performance.now();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const target = heroU();
      cur += (target - cur) * (1 - Math.exp(-Math.min(0.1, (now - lastNow) / 1000) * 6));
      lastNow = now;
      const wide = window.innerWidth >= 1024;
      const fade = Math.min(1, Math.max(0, 1 - (target - 1.1) / 0.8));
      wrap.current.style.opacity = String(fade);
      wrap.current.style.visibility = fade < 0.01 ? "hidden" : "visible";
      if (fade >= 0.01) world.render(cur, now / 1000, pointer, wide ? 0.2 * Math.max(0, 1 - cur / 1.2) : 0);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      delete document.documentElement.dataset.stage;
      world.dispose();
    };
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none fixed inset-0 z-[5] bg-ink" aria-hidden="true">
      <div ref={box} className="h-full w-full" />
    </div>
  );
}
