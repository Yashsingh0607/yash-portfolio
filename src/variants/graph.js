// Variant: "Shortest path". A dark 3D graph. Your nine steps are glowing nodes; as you scroll, a red path
// is traced through the network from node to node, like a graph traversal.
import * as THREE from "three";
import { makeRenderer, disposeAll, viewOffset, fovFor, createKit, ease, rng } from "../lib/kit";
import { music } from "../lib/music";

const N = 9;
const BG = "#120a0c"; // same as the page and the 3D world
const RED = "#ff3b47";
const UP = new THREE.Vector3(0, 1, 0);

// the nine key nodes wind through space, one after another
const KEYS = Array.from({ length: N }, (_, i) => new THREE.Vector3(Math.sin(i * 0.95) * 5.5, Math.cos(i * 0.72) * 3.2 - i * 0.15, -i * 9));
const pathCurve = new THREE.CatmullRomCurve3(KEYS, false, "centripetal");

const POLY = [
  () => new THREE.TetrahedronGeometry(0.7),
  () => new THREE.OctahedronGeometry(0.65),
  () => new THREE.IcosahedronGeometry(0.62),
  () => new THREE.DodecahedronGeometry(0.62),
  () => new THREE.BoxGeometry(0.85, 0.85, 0.85),
  () => new THREE.IcosahedronGeometry(0.62, 1),
  () => new THREE.OctahedronGeometry(0.65),
  () => new THREE.DodecahedronGeometry(0.62),
  () => new THREE.TetrahedronGeometry(0.7),
];

const TUBE_VERT = `
varying float vT;
void main() {
  vT = uv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const TUBE_FRAG = `
uniform float uProg; uniform float uTime; uniform float uBoost;
varying float vT;
void main() {
  float revealed = 1.0 - step(uProg, vT);
  float head = smoothstep(0.03, 0.0, abs(vT - uProg));
  float pulse = 0.55 + 0.45 * sin(vT * 90.0 - uTime * (3.0 + uBoost * 4.0));
  vec3 red = vec3(1.0, 0.23, 0.28);
  vec3 col = red * (0.55 + 0.6 * pulse) + vec3(1.0) * head;
  float a = revealed * 0.95 + (1.0 - revealed) * 0.1 + head;
  gl_FragColor = vec4(col, a);
}`;

export function create(container) {
  const renderer = makeRenderer(container, { shadows: false });
  const kit = createKit(renderer);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 9, 44);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);

  // ---- the network: key nodes plus a scatter of small nodes, each joined to its nearest neighbours ----
  const r = rng(5);
  const pts = [...KEYS.map((k) => k.clone())];
  for (let i = 0; i < 260; i++) pts.push(new THREE.Vector3((r() - 0.5) * 32, (r() - 0.5) * 19, 9 - r() * 96));
  const edgeSet = new Set();
  const edges = [];
  pts.forEach((p, i) => {
    const near = pts
      .map((q, j) => [j, p.distanceToSquared(q)])
      .filter(([j, d]) => j !== i && d < 50)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3);
    near.forEach(([j]) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([i, j]);
      }
    });
  });
  const linePos = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], k) => {
    linePos.set([pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z], k * 6);
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  scene.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: "#6a6a76", transparent: true, opacity: 0.3 })));

  const nodePos = new Float32Array(pts.length * 3);
  pts.forEach((p, i) => nodePos.set([p.x, p.y, p.z], i * 3));
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
  scene.add(new THREE.Points(nodeGeo, new THREE.PointsMaterial({ color: "#a9a9b6", size: 0.09, transparent: true, opacity: 0.85 })));

  // little packets of data running along the edges
  const PACKETS = 90;
  const packets = Array.from({ length: PACKETS }, () => ({ e: Math.floor(r() * edges.length), p: r(), s: 0.15 + r() * 0.35 }));
  const packPos = new Float32Array(PACKETS * 3);
  const packGeo = new THREE.BufferGeometry();
  packGeo.setAttribute("position", new THREE.BufferAttribute(packPos, 3));
  scene.add(
    new THREE.Points(packGeo, new THREE.PointsMaterial({ color: "#ff7a82", size: 0.13, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }))
  );

  // ---- the red path ----
  const lengths = pathCurve.getLengths(1000);
  const total = lengths[lengths.length - 1];
  const arcFrac = (t) => {
    const f = Math.min(1, Math.max(0, t)) * (lengths.length - 1);
    const i = Math.min(lengths.length - 2, Math.floor(f));
    return (lengths[i] + (lengths[i + 1] - lengths[i]) * (f - i)) / total;
  };
  const tubeMat = new THREE.ShaderMaterial({
    vertexShader: TUBE_VERT,
    fragmentShader: TUBE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uProg: { value: 0 }, uTime: { value: 0 }, uBoost: { value: 0 } },
  });
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(pathCurve, 700, 0.03, 6, false), tubeMat));

  // ---- the key nodes ----
  const glowTex = kit.tex(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const keyNodes = KEYS.map((pos, i) => {
    const g = new THREE.Group();
    g.position.copy(pos);
    scene.add(g);
    const wireMat = new THREE.LineBasicMaterial({ color: "#55555e", transparent: true, opacity: 0.95 });
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(POLY[i]()), wireMat);
    g.add(wire);
    const coreMat = new THREE.MeshBasicMaterial({ color: "#55555e" });
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), coreMat));
    const ringMat = new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.008, 8, 96), ringMat);
    ring.rotation.x = Math.PI / 2.4;
    g.add(ring);
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: RED, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(3);
    g.add(glow);
    return { g, wire, wireMat, coreMat, ring, ringMat, glowMat };
  });
  const grey = new THREE.Color("#55555e");
  const white = new THREE.Color("#ffffff");
  const hot = new THREE.Color(RED);
  const tmpC = new THREE.Color();

  // the moving head of the traversal
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  scene.add(head);
  const headGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: RED, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  headGlow.scale.setScalar(1.4);
  head.add(headGlow);

  const hp = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();
  const camP = new THREE.Vector3();
  const lookP = new THREE.Vector3();
  const a3 = new THREE.Vector3();
  const b3 = new THREE.Vector3();
  let width = 1;
  let height = 1;
  let prev = 0;
  let energy = 0.3;
  const par = { x: 0, y: 0 };

  return {
    resize(w, h) {
      if (!w || !h) return;
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = fovFor(w / h);
      camera.updateProjectionMatrix();
    },
    render(u, time, pointer) {
      const dt = Math.min(0.05, Math.max(0.001, time - prev));
      prev = time;
      energy += ((music.playing ? 1 : 0.3) - energy) * Math.min(1, dt * 3);

      const uu = Math.min(N - 1, Math.max(0, u));
      const i = Math.min(N - 2, Math.floor(uu));
      const s = i + ease(uu - i); // dwell on each node, then travel
      const t = s / (N - 1);

      pathCurve.getPoint(t, hp);
      pathCurve.getTangent(t, tan).normalize();
      head.position.copy(hp);
      tubeMat.uniforms.uProg.value = arcFrac(t);
      tubeMat.uniforms.uTime.value = time;
      tubeMat.uniforms.uBoost.value = energy;

      // key nodes light up as they are visited
      keyNodes.forEach((k, idx) => {
        const v = Math.min(1, Math.max(0, (s - idx + 0.35) / 0.35));
        const near = Math.max(0, 1 - Math.abs(s - idx));
        tmpC.copy(grey).lerp(white, v);
        k.wireMat.color.copy(tmpC);
        tmpC.copy(grey).lerp(hot, v);
        k.coreMat.color.copy(tmpC);
        k.ringMat.opacity = 0.25 + 0.6 * v;
        k.glowMat.opacity = v * (0.25 + 0.55 * near);
        k.wire.rotation.y = time * (0.25 + energy * 0.3) + idx;
        k.wire.rotation.x = time * 0.18;
        k.ring.rotation.z = time * (0.3 + energy * 0.4);
      });

      // packets run along random edges
      packets.forEach((pk, idx) => {
        pk.p += dt * pk.s * (1 + energy * 1.5);
        if (pk.p > 1) {
          pk.p = 0;
          pk.e = Math.floor(Math.random() * edges.length);
        }
        const [a, b] = edges[pk.e];
        a3.copy(pts[a]);
        b3.copy(pts[b]);
        a3.lerp(b3, pk.p);
        packPos.set([a3.x, a3.y, a3.z], idx * 3);
      });
      packGeo.attributes.position.needsUpdate = true;

      // camera: behind and above the head, drifting from side to side
      par.x += (pointer.x - par.x) * 0.05;
      par.y += (pointer.y - par.y) * 0.05;
      right.crossVectors(tan, UP).normalize();
      const side = Math.sin(uu * 1.3) * 2.0;
      camP.copy(hp).addScaledVector(tan, -5.2).addScaledVector(UP, 1.5).addScaledVector(right, side);
      camP.x += par.x * 0.5;
      camP.y -= par.y * 0.3;
      lookP.copy(hp).addScaledVector(tan, 2.2);
      camera.position.copy(camP);
      camera.lookAt(lookP);
      viewOffset(camera, width, height, 0.18);

      renderer.render(scene, camera);
    },
    dispose() {
      disposeAll(scene, renderer, container);
    },
  };
}
