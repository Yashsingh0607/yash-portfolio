// Shared helpers for all the 3D variants: renderer setup, small shape helpers and canvas textures.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRenderer(container, { shadows = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);
  return renderer;
}

export function disposeAll(scene, renderer, container) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
  renderer.dispose();
  if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
}

// Wide screens: push the scene right so the text on the left has room. Phones: lift it up.
export function viewOffset(camera, w, h, shift) {
  const wide = w >= 1024 && w / h >= 1.1;
  camera.setViewOffset(w, h, wide ? -shift * w : 0, wide ? 0 : h * 0.12, w, h);
}

export function fovFor(aspect) {
  return aspect >= 1.3 ? 42 : Math.min(84, (2 * Math.atan(0.56 / aspect) * 180) / Math.PI);
}

// Linger on each step, then glide to the next.
export const ease = (t) => {
  const s = Math.min(1, Math.max(0, (t - 0.2) / 0.6));
  return s * s * (3 - 2 * s);
};

export function createKit(renderer) {
  const std = (color, rough = 0.65, metal = 0, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, ...extra });
  const put = (parent, geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const bx = (p, w, h, d, m, x, y, z) => put(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const rbox = (p, w, h, d, m, x, y, z, r = 0.08) =>
    put(p, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, (Math.min(w, h, d) / 2) * 0.9)), m, x, y, z);
  const cyl = (p, rt, rb, h, m, x, y, z, seg = 40) =>
    put(p, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
  const ball = (p, r, m, x, y, z) => put(p, new THREE.SphereGeometry(r, 28, 20), m, x, y, z);
  const torus = (p, r, tube, m, x, y, z, arc = Math.PI * 2) =>
    put(p, new THREE.TorusGeometry(r, tube, 16, 48, arc), m, x, y, z);
  const between = (parent, a, b, r, material) => {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const dir = B.clone().sub(A);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 12), material);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const tex = (w, h, draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    draw(ctx, w, h);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        draw(ctx, w, h);
        t.needsUpdate = true;
      });
    }
    return t;
  };
  const screenPlane = (p, w, h, map, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };
  // A soft dark circle used as a cheap contact shadow.
  const blob = (parent, r, y = 0.01, opacity = 0.25) => {
    const t = tex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, `rgba(0,0,0,${opacity})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    parent.add(m);
    return m;
  };
  return { THREE, std, basic, put, bx, rbox, cyl, ball, torus, between, tex, screenPlane, blob };
}
