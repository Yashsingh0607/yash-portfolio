// A page section as a text panel over the 3D world. The camera flies to scene number `stop`
// (see STATIONS in lib/room.js) when this panel passes the middle of the screen.
export default function Section({ id, stop, side = "left", num, title, intro, children }) {
  return (
    <section id={id} data-stop={stop} className="relative z-10 scroll-mt-16 px-6 py-14 md:px-12 md:py-24">
      <div className="mx-auto max-w-[88rem]">
        <div className="stop-panel" data-side={side}>
          {num && <p className="mb-3 font-mono text-sm text-ice">/ {num}</p>}
          <h2 className="text-4xl font-semibold tracking-[-0.04em] md:text-6xl">{title}</h2>
          {intro && <p className="mt-4 max-w-[56ch] text-lg text-bone-dim">{intro}</p>}
          <div className="mt-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
