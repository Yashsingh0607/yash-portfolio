// The 3D avatar world: a faceless holographic bust in headphones, with a glowing visor line,
// orbiting skill tags, drifting particles and a spectrum ring on the floor.
// It is built from code (no model files). Scrolling moves the camera around the bust, one stop per section.
// Colours come from the active theme (CSS variables), so changing theme recolours the scene.
//
// While a song plays the headphones glow, the head nods and the floor spectrum rises. The beat is
// simulated from play and pause: the songs play inside YouTube's player, whose audio a page cannot read.
import * as THREE from "three";
import { music } from "./music";

// One camera stop per section: Home, About, Projects, Try it, Skills, Coding, Certificates, Contact.
export const STOPS = [
  { name: "SCAN", pos: [0, 0.15, 6.0], look: [0, -0.45, 0] },
  { name: "PROFILE", pos: [2.9, 0.25, 3.4], look: [0, -0.05, 0] },
  { name: "AUDIO", pos: [-3.6, 0.1, 1.8], look: [-0.2, 0, 0] },
  { name: "SPECTRUM", pos: [0.4, 3.6, 4.4], look: [0, -0.9, 0] },
  { name: "STACK", pos: [3.9, -0.9, 4.6], look: [0, -0.2, 0] },
  { name: "ARENA", pos: [-3.4, 0.7, 4.8], look: [0, -0.3, 0] },
  { name: "VISOR", pos: [0.6, 0.2, 2.5], look: [0, 0.05, 0] },
  { name: "SIGNAL", pos: [0, 0.2, 7.4], look: [0, -0.5, 0] },
];

const css = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const ease = (t) => {
  const s = Math.min(1, Math.max(0, (t - 0.15) / 0.7));
  return s * s * (3 - 2 * s);
};

export function createAvatar(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222233, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 4, 5);
  scene.add(key);

  // ---- colour bookkeeping: everything that uses the accent or the text colour registers here ----
  const accentMats = []; // materials with .color
  const fgMats = [];
  const uniforms = { uTime: { value: 0 }, uAccent: { value: new THREE.Color() }, uBase: { value: new THREE.Color() } };
  const accentCol = new THREE.Color();
  const fgCol = new THREE.Color();
  const recolor = () => {
    accentCol.set(css("--c-accent", "#ff4a43"));
    fgCol.set(css("--c-fg", "#f1ece6"));
    uniforms.uAccent.value.copy(accentCol);
    uniforms.uBase.value.copy(fgCol).multiplyScalar(0.55);
    accentMats.forEach((m) => m.color.copy(accentCol));
    fgMats.forEach((m) => m.color.copy(fgCol));
  };
  const accentLine = (opacity) => {
    const m = new THREE.LineBasicMaterial({ transparent: true, opacity, depthWrite: false });
    accentMats.push(m);
    return m;
  };
  const fgLine = (opacity) => {
    const m = new THREE.LineBasicMaterial({ transparent: true, opacity, depthWrite: false });
    fgMats.push(m);
    return m;
  };
  const accentBasic = (opacity = 1) => {
    const m = new THREE.MeshBasicMaterial({ transparent: opacity < 1, opacity });
    accentMats.push(m);
    return m;
  };

  // the hologram: bright at the edges, scan lines moving up, dissolving toward the bottom
  const holo = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz;
        vY = (modelMatrix * vec4(position, 1.0)).y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uAccent; uniform vec3 uBase;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float scan = 0.65 + 0.35 * sin(vY * 70.0 - uTime * 2.5);
        float fade = smoothstep(-3.0, -1.1, vY);
        float a = (0.07 + f * 0.85) * scan * fade;
        vec3 c = mix(uBase, uAccent, clamp(f * 1.3, 0.0, 1.0));
        gl_FragColor = vec4(c, a);
      }`,
  });

  const rig = new THREE.Group(); // the whole avatar, so it can bob with the music
  scene.add(rig);
  const head = new THREE.Group();
  rig.add(head);

  // ---- head: an egg-shaped lathe, a visor line, headphones ----
  const profile = new THREE.SplineCurve(
    [
      [0.0, -0.64], [0.1, -0.62], [0.24, -0.55], [0.35, -0.42], [0.43, -0.24], [0.48, -0.02],
      [0.5, 0.2], [0.46, 0.4], [0.36, 0.56], [0.2, 0.65], [0.0, 0.68],
    ].map(([x, y]) => new THREE.Vector2(x, y))
  )
    .getPoints(48);
  const headGeo = new THREE.LatheGeometry(profile, 64);
  const skull = new THREE.Mesh(headGeo, holo);
  skull.scale.set(0.92, 1, 1.02);
  head.add(skull);
  const skullWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.LatheGeometry(profile.filter((_, i) => i % 3 === 0), 28)), accentLine(0.22));
  skullWire.scale.set(0.935, 1.005, 1.035);
  head.add(skullWire);

  // visor: a thin glowing arc across the eyes
  const visorGroup = new THREE.Group();
  visorGroup.scale.set(0.93, 1, 1.03);
  visorGroup.position.y = 0.08;
  head.add(visorGroup);
  const visorGeo = new THREE.TorusGeometry(0.505, 0.012, 8, 48, 1.9);
  visorGeo.rotateZ(Math.PI / 2 - 0.95);
  const visor = new THREE.Mesh(visorGeo, accentBasic());
  visor.rotation.x = Math.PI / 2;
  visorGroup.add(visor);
  const visorGlow = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.05, 8, 48, 1.9), accentBasic(0.14));
  visorGlow.geometry.rotateZ(Math.PI / 2 - 0.95);
  visorGlow.rotation.x = Math.PI / 2;
  visorGroup.add(visorGlow);

  // headphones: a dark band, dark cups, glowing rings
  const dark = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.35, metalness: 0.6 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.04, 14, 64, Math.PI), dark);
  band.position.y = 0.0;
  band.scale.set(1, 1.02, 1);
  head.add(band);
  const rings = [];
  [-1, 1].forEach((s) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 40), dark);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(s * 0.6, -0.02, 0.0);
    head.add(cup);
    const pad = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 12, 36), new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.9 }));
    pad.rotation.y = Math.PI / 2;
    pad.position.set(s * 0.53, -0.02, 0);
    head.add(pad);
    const ringMat = accentBasic();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 40), ringMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(s * 0.682, -0.02, 0);
    head.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.12, 32), accentBasic(0.18));
    disc.rotation.y = s * Math.PI / 2;
    disc.position.set(s * 0.681, -0.02, 0);
    head.add(disc);
    rings.push(ring, disc);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), dark);
    stem.position.set(s * 0.6, 0.12, 0);
    head.add(stem);
  });

  // ---- neck, shoulders, chest ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 32, 1, true), holo);
  neck.position.y = -0.85;
  rig.add(neck);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), holo);
  shoulders.scale.set(1.35, 0.5, 0.7);
  shoulders.position.y = -1.35;
  rig.add(shoulders);
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 2.2, 48, 1, true), holo);
  chest.scale.z = 0.62;
  chest.position.y = -2.4;
  rig.add(chest);
  const bodyWire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1, 24, 10)), accentLine(0.14));
  bodyWire.scale.copy(shoulders.scale).multiplyScalar(1.01);
  bodyWire.position.copy(shoulders.position);
  rig.add(bodyWire);

  // ---- a soft glow behind the head ----
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  {
    const g = glowCanvas.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,0.9)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.25)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
  accentMats.push(halo.material);
  halo.scale.set(6, 6, 1);
  halo.position.set(0, -0.2, -1.2);
  scene.add(halo);

  // ---- orbit rings with beads ----
  const orbits = [
    { r: 1.9, tilt: [1.25, 0, 0.2], speed: 0.35, op: 0.5 },
    { r: 2.35, tilt: [1.1, 0, -0.35], speed: -0.25, op: 0.3 },
  ].map((o, i) => {
    const pts = [];
    for (let k = 0; k < 160; k++) pts.push(new THREE.Vector3(Math.cos((k / 160) * Math.PI * 2) * o.r, 0, Math.sin((k / 160) * Math.PI * 2) * o.r));
    const g = new THREE.Group();
    g.rotation.set(...o.tilt);
    g.position.y = -0.2;
    scene.add(g);
    g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), i ? fgLine(o.op) : accentLine(o.op)));
    const beads = [0, 1].map((j) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), accentBasic());
      g.add(b);
      return { b, j };
    });
    return { ...o, g, beads };
  });

  // ---- skill tags drifting around the bust ----
  const tags = ["Java", "DSA", "Next.js", "Python", "Spring", "TypeScript", "AI", "Security"].map((text, i, all) => {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 80;
    const g = c.getContext("2d");
    g.font = "600 40px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fff";
    g.fillText(text, 160, 42);
    const tex = new THREE.CanvasTexture(c);
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.85 });
    fgMats.push(m);
    const s = new THREE.Sprite(m);
    s.scale.set(1.0, 0.25, 1);
    scene.add(s);
    return { s, a: (i / all.length) * Math.PI * 2, r: 2.9 + (i % 2) * 0.35, y: -0.9 + ((i * 7) % 5) * 0.45 };
  });

  // ---- floor: rings, ticks and a spectrum ring of bars ----
  const floor = new THREE.Group();
  floor.position.y = -2.7;
  scene.add(floor);
  [1.6, 2.4, 3.2, 4.2].forEach((r, i) => {
    const pts = [];
    for (let k = 0; k < 128; k++) pts.push(new THREE.Vector3(Math.cos((k / 128) * Math.PI * 2) * r, 0, Math.sin((k / 128) * Math.PI * 2) * r));
    floor.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), i === 1 ? accentLine(0.6) : fgLine(0.2 - i * 0.03)));
  });
  const N = 64;
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1, 0.06), accentBasic(), N);
  bars.frustumCulled = false;
  floor.add(bars);
  const dummy = new THREE.Object3D();

  // ---- drifting particles ----
  const PN = 320;
  const pArr = new Float32Array(PN * 3);
  const pSeed = [];
  for (let i = 0; i < PN; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.5 + Math.random() * 4.5;
    pArr[i * 3] = Math.cos(a) * r;
    pArr[i * 3 + 1] = -3 + Math.random() * 6;
    pArr[i * 3 + 2] = Math.sin(a) * r - 0.5;
    pSeed.push(0.1 + Math.random() * 0.3);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pArr, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.04, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending });
  fgMats.push(pMat);
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  scene.add(points);

  recolor();
  const watch = new MutationObserver(recolor);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // ---- camera path ----
  const posCurve = new THREE.CatmullRomCurve3(STOPS.map((s) => new THREE.Vector3(...s.pos)), false, "centripetal");
  const lookCurve = new THREE.CatmullRomCurve3(STOPS.map((s) => new THREE.Vector3(...s.look)), false, "centripetal");
  const posV = new THREE.Vector3();
  const lookV = new THREE.Vector3();
  const par = { x: 0, y: 0 };
  const size = { w: 0, h: 0 };
  let back = 1; // move the camera back on narrow canvases so the bust still fits
  let energy = 0;
  let lastTime = 0;

  return {
    resize(w, h) {
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      size.w = w;
      size.h = h;
      camera.aspect = w / h;
      back = Math.max(1, 0.85 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    // u runs from 0 to STOPS.length - 1, pointer is -1..1
    render(u, time, pointer, shift = 0) {
      const last = STOPS.length - 1;
      const uu = Math.min(last, Math.max(0, u));
      const i = Math.min(last - 1, Math.floor(uu));
      const t = (i + ease(uu - i)) / last;
      posCurve.getPoint(t, posV);
      lookCurve.getPoint(t, lookV);
      par.x += (pointer.x - par.x) * 0.05;
      par.y += (pointer.y - par.y) * 0.05;
      camera.position.set(lookV.x + (posV.x - lookV.x) * back + par.x * 0.3, lookV.y + (posV.y - lookV.y) * back - par.y * 0.2, lookV.z + (posV.z - lookV.z) * back);
      camera.lookAt(lookV);
      if (size.w) camera.setViewOffset(size.w, size.h, -shift * size.w, 0, size.w, size.h);

      const dt = Math.min(0.1, Math.max(0, time - lastTime));
      lastTime = time;
      // The beat drives the headphone glow, the head nod, the rings and the floor spectrum.
      energy += ((music.playing ? 1 : 0) - energy) * Math.min(1, dt * 3);
      const beat = Math.pow(0.5 + 0.5 * Math.sin(time * 11.4), 3);
      uniforms.uTime.value = time;

      // the head follows the pointer a little and nods to the music
      head.rotation.y += (par.x * 0.95 - head.rotation.y) * 0.1;
      rig.rotation.y += (par.x * 0.3 - rig.rotation.y) * 0.06;
      rig.rotation.z += (-par.x * 0.04 - rig.rotation.z) * 0.06;
      head.rotation.x += (par.y * 0.5 + Math.max(0, Math.sin(time * 5.7)) * 0.07 * energy - head.rotation.x) * 0.1;
      rig.position.y = Math.sin(time * 0.9) * 0.03 + beat * 0.025 * energy;
      halo.material.opacity = 0.3 + 0.25 * energy * beat;
      rings.forEach((r) => r.scale.setScalar(1 + 0.12 * energy * beat));

      orbits.forEach((o) =>
        o.beads.forEach(({ b, j }) => {
          const a = time * o.speed + j * Math.PI;
          b.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r);
        })
      );
      tags.forEach((tg, k) => {
        const a = tg.a + time * (0.12 + 0.05 * energy);
        tg.s.position.set(Math.cos(a) * tg.r, tg.y + Math.sin(time * 0.6 + k) * 0.08, Math.sin(a) * tg.r);
      });

      for (let k = 0; k < N; k++) {
        const a = (k / N) * Math.PI * 2;
        const v = 0.5 + 0.5 * Math.sin(time * (1.5 + (k % 7) * 0.3) + k * 1.7);
        const w = 0.5 + 0.5 * Math.sin(time * 3.1 + k * 0.6);
        const h = 0.05 + 0.08 * v + energy * (0.15 + 1.1 * v * w * (0.45 + 0.55 * beat));
        dummy.position.set(Math.cos(a) * 2.4, h / 2, Math.sin(a) * 2.4);
        dummy.rotation.set(0, -a, 0);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        bars.setMatrixAt(k, dummy.matrix);
      }
      bars.instanceMatrix.needsUpdate = true;

      const pos = pGeo.attributes.position;
      for (let k = 0; k < PN; k++) {
        let y = pos.getY(k) + pSeed[k] * dt * (1 + 2 * energy);
        if (y > 3) y = -3;
        pos.setY(k, y);
      }
      pos.needsUpdate = true;

      renderer.render(scene, camera);
    },
    dispose() {
      watch.disconnect();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    },
  };
}
