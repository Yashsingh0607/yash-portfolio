// A procedural 3D world for the whole page. Nothing is downloaded: every object is built from
// simple shapes and canvas textures. A cool guy in headphones sits at a laptop, then the camera
// flies on to floating scenes, one per chapter and one per section further down the page.
//
// Tune: C (colours), LIGHT (brightness), STATIONS and CAM (where scenes sit and where the camera stands).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const C = {
  bg: "#120a0c",
  plat: "#2a1519",
  red: "#d62a2f",
  redDeep: "#8c1c2b",
  bone: "#efe6dc",
  steel: "#aab1bd",
  graphite: "#33363d",
  slate: "#2a2c33",
  dark: "#0d0d11",
  silver: "#cfd3da",
  wood: "#7a4f35",
  tan: "#b07a4f",
  jacket: "#17181d",
  skin: "#d9a577",
  skinDark: "#b9835a",
  hair: "#0f0f12",
};

const LIGHT = { hemi: 1.3, key: 2.8, rim: 1.1 };

// Scene positions. 0 intro, 1 to 4 story chapters, 5 about, 6 projects, 7 demo, 8 skills,
// 9 problem solving, 10 certificates, 11 contact.
const STATIONS = [
  [0, 0, 0],
  [9, -1.5, -13],
  [-8, -3, -27],
  [8, -4.5, -41],
  [-7, -6, -55],
  [0, -7.5, -69],
  [8, -9, -83],
  [-8, -10.5, -97],
  [8, -12, -111],
  [-8, -13.5, -125],
  [8, -15, -139],
  [0, -16.5, -153],
];
// off = camera position relative to the scene, lookY = height it looks at,
// shift = push the scene sideways on wide screens (+ moves it right) to leave room for text.
const CAM = [
  { off: [0, 2.4, 7.2], lookY: 1.3, shift: 0.2 },
  { off: [-1.5, 3.3, 8.2], lookY: 1.2, shift: 0.2 },
  { off: [1.5, 3.4, 8.6], lookY: 1.6, shift: -0.2 },
  { off: [-1.5, 3.3, 8.2], lookY: 1.3, shift: 0.2 },
  { off: [1.5, 3.3, 8.2], lookY: 1.2, shift: -0.2 },
  { off: [0, 3.0, 8.4], lookY: 2.0, shift: 0.22 },
  { off: [1.2, 3.6, 9.6], lookY: 1.4, shift: -0.22 },
  { off: [-1.5, 4.2, 8.4], lookY: 0.7, shift: 0.22 },
  { off: [1.5, 3.4, 9.0], lookY: 1.8, shift: -0.22 },
  { off: [-1.5, 3.6, 8.6], lookY: 1.2, shift: 0.22 },
  { off: [1.5, 3.4, 9.0], lookY: 1.6, shift: -0.22 },
  { off: [0, 3.2, 8.2], lookY: 1.2, shift: 0.22 },
];

export const SHOTS = STATIONS.map(([x, y, z], i) => ({
  pos: [x + CAM[i].off[0], y + CAM[i].off[1], z + CAM[i].off[2]],
  look: [x, y + CAM[i].lookY, z],
  shift: CAM[i].shift,
}));

const posCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.pos)), false, "centripetal");
const lookCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.look)), false, "centripetal");

// Linger on each stop, then glide to the next.
const ease = (t) => {
  const s = Math.min(1, Math.max(0, (t - 0.2) / 0.6));
  return s * s * (3 - 2 * s);
};

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function textTexture(renderer, w, h, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      draw(ctx, w, h);
      tex.needsUpdate = true;
    });
  }
  return tex;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(" ");
  let line = "";
  let yy = y;
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  });
  ctx.fillText(line, x, yy);
  return yy;
}

const F = "'General Sans', sans-serif";
const MONO = "'JetBrains Mono', monospace";

const drawJava = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = C.bone;
  ctx.font = `700 120px ${F}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("JAVA", w / 2, h / 2);
};

const drawTerminal = (ctx, w, h) => {
  ctx.fillStyle = "#0b0709";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1c1014";
  ctx.fillRect(0, 0, w, 44);
  [C.red, C.steel, C.bone].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(30 + i * 30, 22, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.font = `500 34px ${MONO}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  [
    [C.red, "$ encrypt secret.txt"],
    [C.bone, "password: ••••••••"],
    [C.steel, "key  = PBKDF2(65536)"],
    [C.steel, "mode = AES-CBC"],
    [C.red, "done: secret.txt.enc"],
  ].forEach(([c, t], i) => {
    ctx.fillStyle = c;
    ctx.fillText(t, 36, 110 + i * 62);
  });
};

const drawResolve = (ctx, w, h) => {
  ctx.fillStyle = "#130b0d";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1e1114";
  ctx.fillRect(0, 0, w, 60);
  ctx.fillStyle = C.bone;
  ctx.font = `700 34px ${F}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText("ResolveAI", 30, 41);
  const rows = ["Payment failed at checkout", "Cannot reset my password", "Invoice shows wrong total", "App crashes on login"];
  ctx.font = `500 26px ${F}`;
  rows.forEach((t, i) => {
    rr(ctx, 30, 90 + i * 76, 560, 62, 12);
    ctx.fillStyle = i === 0 ? "#2a1519" : "#1a0f12";
    ctx.fill();
    ctx.fillStyle = i === 0 ? C.red : C.steel;
    ctx.beginPath();
    ctx.arc(60, 121 + i * 76, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.bone;
    ctx.fillText(t, 86, 130 + i * 76);
  });
  rr(ctx, 620, 90, 374, 290, 16);
  ctx.fillStyle = "#1e1114";
  ctx.fill();
  ctx.fillStyle = C.steel;
  ctx.font = `500 22px ${F}`;
  ctx.fillText("AI copilot", 648, 132);
  ctx.fillStyle = C.bone;
  ctx.font = `700 72px ${F}`;
  ctx.fillText("92%", 648, 216);
  ctx.fillStyle = C.steel;
  ctx.font = `400 22px ${F}`;
  ctx.fillText("confidence", 648, 250);
  rr(ctx, 648, 280, 320, 14, 7);
  ctx.fillStyle = "#33252a";
  ctx.fill();
  rr(ctx, 648, 280, 320 * 0.92, 14, 7);
  ctx.fillStyle = C.red;
  ctx.fill();
};

const drawMusicUi = (ctx, w, h) => {
  ctx.fillStyle = "#130b0d";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.steel;
  ctx.font = `500 26px ${F}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText("Now playing", 40, 70);
  ctx.fillStyle = C.bone;
  ctx.font = `700 64px ${F}`;
  ctx.fillText("AdaptiveMusic", 40, 150);
  [["Similarity", 0.82, C.red], ["Exploration", 0.45, C.steel], ["Diversity", 0.3, C.bone]].forEach(([n, f, c], i) => {
    ctx.fillStyle = C.steel;
    ctx.font = `400 24px ${F}`;
    ctx.fillText(n, 40, 235 + i * 70);
    rr(ctx, 40, 252 + i * 70, 900, 14, 7);
    ctx.fillStyle = "#33252a";
    ctx.fill();
    rr(ctx, 40, 252 + i * 70, 900 * f, 14, 7);
    ctx.fillStyle = c;
    ctx.fill();
  });
};

const drawId = (ctx, w, h) => {
  ctx.fillStyle = "#f4eee6";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.redDeep;
  ctx.fillRect(0, 0, w, 170);
  ctx.fillStyle = C.bone;
  ctx.font = `700 46px ${F}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("GL BAJAJ", w / 2, 86);
  ctx.font = `500 26px ${F}`;
  ctx.fillText("Greater Noida", w / 2, 128);
  ctx.fillStyle = "#33363d";
  ctx.beginPath();
  ctx.arc(w / 2, 330, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a4e57";
  ctx.beginPath();
  ctx.arc(w / 2, 300, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w / 2, 395, 66, 44, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#17181d";
  ctx.font = `700 54px ${F}`;
  ctx.fillText("Yash Vardhan", w / 2, 520);
  ctx.fillText("Singh", w / 2, 580);
  ctx.fillStyle = C.redDeep;
  ctx.font = `500 30px ${F}`;
  ctx.fillText("B.Tech · Information Technology", w / 2, 640);
  ctx.fillStyle = "#17181d";
  for (let i = 0; i < 38; i++) {
    const bw = 3 + ((i * 7) % 5);
    ctx.fillRect(70 + i * 12, 700, bw, 90);
  }
};

const drawSkill = (label, dark) => (ctx, w, h) => {
  ctx.fillStyle = dark ? "#1b1417" : "#f1e9de";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.red;
  ctx.fillRect(0, h - 26, w, 26);
  ctx.fillStyle = dark ? C.bone : "#17181d";
  ctx.font = `700 ${label.length > 7 ? 46 : 64}px ${F}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, w / 2, h / 2 - 8);
};

const drawPodium = (name, rating) => (ctx, w, h) => {
  ctx.fillStyle = "#2a2c33";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.red;
  ctx.fillRect(0, 0, w, 14);
  ctx.fillStyle = C.steel;
  ctx.font = `500 44px ${F}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(name, w / 2, 100);
  ctx.fillStyle = C.bone;
  ctx.font = `700 120px ${F}`;
  ctx.fillText(rating, w / 2, 210);
};

const drawCert = (title, issuer, term, elite) => (ctx, w, h) => {
  ctx.fillStyle = "#f4eee6";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = C.redDeep;
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, w - 60, h - 60);
  ctx.fillStyle = C.redDeep;
  ctx.font = `700 40px ${F}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("NPTEL", w / 2, 100);
  ctx.fillStyle = "#17181d";
  ctx.font = `700 46px ${F}`;
  const endY = wrap(ctx, title, w / 2, 175, w - 120, 54);
  ctx.fillStyle = "#4a4e57";
  ctx.font = `500 30px ${F}`;
  ctx.fillText(issuer, w / 2, endY + 60);
  ctx.fillText(term, w / 2, endY + 100);
  if (elite) {
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(w - 95, h - 95, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.bone;
    ctx.font = `700 22px ${F}`;
    ctx.fillText("ELITE", w - 95, h - 87);
  }
};

const drawAt = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = C.red;
  ctx.font = `700 380px ${F}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("@", w / 2, h / 2 + 20);
};

export function createRoom(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.bg);
  scene.fog = new THREE.Fog(C.bg, 14, 60);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140);

  // ---- helpers ----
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
  const screenPlane = (p, w, h, tex, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(x, y, z);
    p.add(m);
    return m;
  };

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

  const anims = [];

  // ---- lights ----
  scene.add(new THREE.HemisphereLight(0xd9c7c0, 0x1a0c0f, LIGHT.hemi));
  const key = new THREE.DirectionalLight(0xfff1e6, LIGHT.key);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0006;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xff3b3b, LIGHT.rim);
  scene.add(rim, rim.target);

  // ---- stars ----
  {
    const r = rng(11);
    const n = 900;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (r() - 0.5) * 80;
      arr[i * 3 + 1] = 8 - r() * 40;
      arr[i * 3 + 2] = 10 - r() * 185;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: C.bone, size: 0.07, fog: false })));
  }

  // ---- floating platform for each scene ----
  const stations = STATIONS.map(([x, y, z]) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    scene.add(g);
    cyl(g, 3.4, 3.1, 0.4, std(C.plat, 0.8), 0, -0.2, 0, 64);
    const ring = torus(g, 3.4, 0.04, basic(C.red), 0, -0.01, 0);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    return g;
  });

  // ---- shared pieces ----
  function headphones(scale = 1) {
    const g = new THREE.Group();
    const bandMat = std(C.graphite, 0.5, 0.2);
    const cupMat = std(C.bone, 0.4, 0.1);
    const padMat = std("#1c1417", 0.9);
    const band = torus(g, 0.62, 0.05, bandMat, 0, 0, 0, Math.PI);
    band.scale.y = 0.86;
    [-1, 1].forEach((s) => {
      const cup = cyl(g, 0.27, 0.27, 0.16, cupMat, s * 0.66, -0.02, 0, 40);
      cup.rotation.z = Math.PI / 2;
      const face = torus(g, 0.2, 0.028, std(C.red, 0.4), s * 0.745, -0.02, 0);
      face.rotation.y = Math.PI / 2;
      const pad = torus(g, 0.2, 0.065, padMat, s * 0.57, -0.02, 0);
      pad.rotation.y = Math.PI / 2;
      bx(g, 0.07, 0.2, 0.07, bandMat, s * 0.62, 0.07, 0);
    });
    g.scale.setScalar(scale);
    return g;
  }

  function noteField(parent, color, count, baseY, height) {
    const r = rng(5);
    const list = [];
    for (let i = 0; i < count; i++) {
      const mat = basic(color, { transparent: true });
      const g = new THREE.Group();
      const head = ball(g, 0.09, mat, 0, 0, 0);
      head.scale.set(1.25, 0.9, 0.7);
      bx(g, 0.03, 0.34, 0.03, mat, 0.1, 0.17, 0);
      const flag = bx(g, 0.15, 0.05, 0.03, mat, 0.17, 0.33, 0);
      flag.rotation.z = -0.4;
      g.children.forEach((c) => (c.castShadow = false));
      parent.add(g);
      list.push({ g, mat, phase: i / count, x: (i % 2 ? 1 : -1) * (1.0 + r() * 0.6) });
    }
    anims.push((t) => {
      list.forEach((n) => {
        const f = (t * 0.22 + n.phase) % 1;
        n.g.position.set(n.x + Math.sin(t + n.phase * 6) * 0.12, baseY + f * height, 0.2);
        n.g.rotation.z = Math.sin(t * 2 + n.phase * 5) * 0.2;
        n.mat.opacity = Math.sin(Math.PI * f);
      });
    });
  }

  function book(parent, w, h, d, cover, x, y, z, rotY) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
    const cm = std(cover, 0.6);
    bx(g, w, 0.05, d, cm, 0, -h / 2 + 0.025, 0);
    bx(g, w, 0.05, d, cm, 0, h / 2 - 0.025, 0);
    bx(g, 0.07, h, d, cm, -w / 2 + 0.035, 0, 0);
    bx(g, w - 0.1, h - 0.1, d - 0.05, std("#f3ecda", 0.95), 0.04, 0, 0);
    bx(g, 0.075, 0.06, d * 0.55, std(C.bone, 0.5), -w / 2 + 0.036, 0, 0);
    return g;
  }

  function monitor(parent, tex, x, z, rotY, scale) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);
    parent.add(g);
    rbox(g, 2.1, 1.35, 0.12, std(C.dark, 0.5, 0.2), 0, 1.75, 0, 0.07);
    screenPlane(g, 1.94, 1.19, tex, 0, 1.75, 0.065);
    cyl(g, 0.06, 0.06, 1.0, std(C.slate, 0.5, 0.3), 0, 0.55, -0.02, 16);
    rbox(g, 0.9, 0.06, 0.5, std(C.slate, 0.5, 0.3), 0, 0.03, -0.02, 0.03);
    return g;
  }

  // ======================================================
  // 0. Intro: a cool guy in headphones at a laptop
  // ======================================================
  {
    const hero = new THREE.Group();
    hero.position.y = 0.8;
    stations[0].add(hero);

    const jacket = std(C.jacket, 0.55);
    const trim = std(C.redDeep, 0.7);
    const skin = std(C.skin, 0.8);
    const skinDark = std(C.skinDark, 0.8);
    const hair = std(C.hair, 0.6);
    const wood = std(C.wood, 0.55);
    const metal = std(C.slate, 0.5, 0.3);
    const silver = std(C.silver, 0.35, 0.4);
    const chairMat = std("#26272d", 0.8);

    rbox(hero, 1.5, 0.14, 1.2, chairMat, 0, -0.38, -0.1, 0.05);
    rbox(hero, 1.4, 1.6, 0.14, chairMat, 0, 0.42, -0.74, 0.06);
    cyl(hero, 0.08, 0.08, 0.42, metal, 0, -0.6, -0.1, 16);
    cyl(hero, 0.62, 0.62, 0.06, metal, 0, -0.77, -0.1, 32);

    rbox(hero, 3.4, 0.12, 1.7, wood, 0, 0.17, 1.1, 0.04);
    [[-1.5, 0.5], [1.5, 0.5], [-1.5, 1.7], [1.5, 1.7]].forEach(([x, z]) => bx(hero, 0.1, 1.02, 0.1, metal, x, -0.29, z));

    // bomber jacket over a red hoodie
    const torso = put(hero, new THREE.CapsuleGeometry(0.52, 0.55, 8, 20), jacket, 0, 0.3, 0);
    torso.scale.set(1.15, 1, 0.8);
    ball(hero, 0.4, trim, 0, 1.0, -0.26).scale.set(1.2, 0.8, 0.6);
    cyl(hero, 0.17, 0.2, 0.3, skin, 0, 1.1, 0, 20);
    const collar = torus(hero, 0.28, 0.1, trim, 0, 1.06, 0.02);
    collar.rotation.x = Math.PI / 2;
    bx(hero, 0.03, 0.95, 0.03, silver, 0, 0.55, 0.42);
    [-1, 1].forEach((s) => {
      between(hero, [s * 0.62, 0.9, 0], [s * 0.72, 0.35, 0.35], 0.17, jacket);
      between(hero, [s * 0.72, 0.35, 0.35], [s * 0.36, 0.34, 0.9], 0.15, jacket);
      const cuff = torus(hero, 0.15, 0.04, trim, s * 0.36, 0.34, 0.9);
      cuff.rotation.y = Math.PI / 2 - s * 0.4;
      ball(hero, 0.13, skin, s * 0.34, 0.34, 0.99);
    });

    // head: short modern hair, sunglasses, a smirk
    const head = new THREE.Group();
    head.position.set(0, 1.58, 0);
    hero.add(head);
    put(head, new THREE.SphereGeometry(0.5, 40, 28), skin).scale.set(1, 1.06, 1);
    const cap = put(head, new THREE.SphereGeometry(0.535, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.46), hair);
    cap.scale.set(1, 0.9, 1.02);
    cap.rotation.x = -0.28;
    const sweep = rbox(head, 0.95, 0.17, 0.36, hair, 0.05, 0.43, 0.27, 0.07);
    sweep.rotation.set(0.35, 0, -0.14);
    const lensMat = std("#1a090c", 0.12, 0.6);
    const frameMat = std("#0a0a0d", 0.4);
    [-1, 1].forEach((s) => {
      rbox(head, 0.38, 0.22, 0.07, lensMat, s * 0.21, 0.03, 0.49, 0.07);
      rbox(head, 0.42, 0.04, 0.075, frameMat, s * 0.21, 0.15, 0.49, 0.015);
      bx(head, 0.04, 0.035, 0.5, frameMat, s * 0.42, 0.06, 0.25);
      ball(head, 0.09, skin, s * 0.5, -0.02, 0);
    });
    bx(head, 0.12, 0.035, 0.06, frameMat, 0, 0.08, 0.5);
    ball(head, 0.065, skinDark, 0, -0.08, 0.5).scale.z = 0.8;
    const mouth = torus(head, 0.1, 0.02, std("#6b3a2a", 0.7), 0.04, -0.21, 0.46, Math.PI);
    mouth.rotation.z = Math.PI + 0.18;
    head.add(headphones(1));

    // laptop (back faces the viewer, with a red glow logo)
    rbox(hero, 1.5, 0.07, 1.0, silver, 0, 0.29, 1.15, 0.03);
    bx(hero, 1.3, 0.01, 0.7, std("#aab1bd", 0.6), 0, 0.327, 1.1);
    const lid = new THREE.Group();
    lid.position.set(0, 0.33, 1.65);
    lid.rotation.x = 0.26;
    hero.add(lid);
    rbox(lid, 1.5, 0.78, 0.05, silver, 0, 0.4, 0, 0.03);
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.09, 28), basic(C.red));
    logo.position.set(0, 0.42, 0.028);
    lid.add(logo);

    const mug = new THREE.Group();
    mug.position.set(1.3, 0.23, 0.9);
    hero.add(mug);
    cyl(mug, 0.17, 0.15, 0.3, std(C.bone, 0.5), 0, 0.15, 0, 28);
    torus(mug, 0.09, 0.03, std(C.bone, 0.5), 0.2, 0.15, 0, Math.PI).rotation.z = -Math.PI / 2;
    rbox(hero, 0.8, 0.06, 0.6, std(C.graphite, 0.7), -1.2, 0.26, 0.9, 0.02).rotation.y = 0.3;

    noteField(hero, C.red, 5, 1.2, 2.2);
    anims.push((t) => {
      head.rotation.z = Math.sin(t * 3.2) * 0.05;
      head.rotation.y = Math.sin(t * 0.8) * 0.14;
      torso.scale.y = 1 + Math.sin(t * 3.2) * 0.008;
    });
  }

  // ======================================================
  // 1. 2024: books and a graduation cap
  // ======================================================
  {
    const g = stations[1];
    const stack = [
      [2.7, 0.44, 1.9, C.red, 0.12],
      [2.4, 0.36, 1.7, C.graphite, -0.18],
      [2.2, 0.4, 1.55, C.tan, 0.22],
      [1.9, 0.32, 1.35, C.bone, -0.08],
    ];
    let y = 0;
    stack.forEach(([w, h, d, c, r]) => {
      book(g, w, h, d, c, -0.2, y + h / 2, 0, r);
      y += h;
    });
    const capG = new THREE.Group();
    capG.position.set(-0.2, y + 0.02, 0);
    capG.rotation.y = 0.2;
    g.add(capG);
    const black = std("#0f0f12", 0.6);
    cyl(capG, 0.55, 0.5, 0.26, black, 0, 0.13, 0, 36);
    rbox(capG, 2.0, 0.07, 2.0, black, 0, 0.3, 0, 0.03).rotation.y = Math.PI / 4;
    ball(capG, 0.07, std(C.red, 0.4), 0, 0.37, 0);
    between(capG, [0, 0.36, 0], [0.95, 0.31, 0.95], 0.018, std(C.red, 0.4));
    cyl(capG, 0.06, 0.04, 0.34, std(C.red, 0.4), 0.95, 0.15, 0.95, 12);
    const pencil = new THREE.Group();
    pencil.position.set(2.3, 0.85, 0.5);
    pencil.rotation.z = 0.22;
    g.add(pencil);
    cyl(pencil, 0.09, 0.09, 1.5, std(C.red, 0.5), 0, 0, 0, 6);
    put(pencil, new THREE.ConeGeometry(0.09, 0.26, 6), std(C.tan, 0.7), 0, -0.88, 0).rotation.z = Math.PI;
    put(pencil, new THREE.ConeGeometry(0.035, 0.09, 6), std(C.dark, 0.5), 0, -1.0, 0).rotation.z = Math.PI;
    cyl(pencil, 0.095, 0.095, 0.14, std(C.silver, 0.3, 0.6), 0, 0.82, 0, 12);
    cyl(pencil, 0.09, 0.09, 0.12, std(C.bone, 0.8), 0, 0.94, 0, 12);
    anims.push((t) => {
      capG.position.y = y + 0.02 + Math.sin(t * 1.4) * 0.05;
    });
  }

  // ======================================================
  // 2. 2025: a mug of Java and a binary tree
  // ======================================================
  {
    const g = stations[2];
    const mugG = new THREE.Group();
    mugG.position.set(-0.7, 0, 0.4);
    g.add(mugG);
    const mugMat = std(C.red, 0.4);
    cyl(mugG, 0.85, 0.75, 1.2, mugMat, 0, 0.6, 0, 56);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.78, 40), basic("#2a1a14"));
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 1.15;
    mugG.add(coffee);
    torus(mugG, 0.82, 0.045, std(C.bone, 0.4), 0, 1.2, 0).rotation.x = Math.PI / 2;
    torus(mugG, 0.4, 0.1, mugMat, 0.8, 0.6, 0, Math.PI).rotation.z = -Math.PI / 2;
    const decalTex = textTexture(renderer, 512, 256, drawJava);
    const decal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.8, 0.5, 40, 1, true, -Math.PI / 3, (2 * Math.PI) / 3),
      new THREE.MeshBasicMaterial({ map: decalTex, transparent: true })
    );
    decal.position.y = 0.6;
    mugG.add(decal);
    const puffs = [0, 1, 2, 3].map((i) => {
      const mat = basic("#ffffff", { transparent: true, opacity: 0.3 });
      const p = ball(mugG, 0.13, mat, 0, 1.3, 0);
      p.castShadow = false;
      return { p, mat, i };
    });
    anims.push((t) => {
      puffs.forEach(({ p, mat, i }) => {
        const f = (t * 0.2 + i / 4) % 1;
        p.position.set(Math.sin(f * 6 + i) * 0.15, 1.3 + f * 1.1, 0);
        p.scale.setScalar(0.7 + f * 0.9);
        mat.opacity = 0.32 * (1 - f);
      });
    });

    const tree = new THREE.Group();
    tree.position.set(1.9, 0.5, -0.9);
    tree.scale.setScalar(0.8);
    g.add(tree);
    const nodes = [
      [0, 2.4, 0, C.red],
      [-0.95, 1.5, 0, C.steel],
      [0.95, 1.5, 0, C.steel],
      [-1.4, 0.6, 0, C.bone],
      [-0.5, 0.6, 0, C.bone],
      [0.5, 0.6, 0, C.bone],
      [1.4, 0.6, 0, C.bone],
    ];
    const edgeMat = std("#8a8f99", 0.6);
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) =>
      between(tree, nodes[a].slice(0, 3), nodes[b].slice(0, 3), 0.035, edgeMat)
    );
    const balls = nodes.map(([x, y, z, c]) => ball(tree, 0.28, std(c, 0.4), x, y, z));
    anims.push((t) => {
      balls.forEach((b, i) => b.scale.setScalar(1 + Math.sin(t * 1.4 + i) * 0.04));
    });
  }

  // ======================================================
  // 3. 2026: a padlock, a key and a terminal
  // ======================================================
  {
    const g = stations[3];
    const lock = new THREE.Group();
    lock.position.set(-0.5, 0, 0.5);
    g.add(lock);
    rbox(lock, 1.9, 1.5, 0.85, std(C.red, 0.4, 0.15), 0, 0.75, 0, 0.2);
    const steel = std(C.silver, 0.3, 0.5);
    [-0.6, 0.6].forEach((x) => cyl(lock, 0.14, 0.14, 0.38, steel, x, 1.69, 0, 24));
    torus(lock, 0.6, 0.14, steel, 0, 1.88, 0, Math.PI);
    cyl(lock, 0.15, 0.15, 0.06, std(C.dark, 0.6), 0, 0.85, 0.43, 24).rotation.x = Math.PI / 2;
    bx(lock, 0.08, 0.34, 0.06, std(C.dark, 0.6), 0, 0.62, 0.43);
    rbox(lock, 1.6, 0.06, 0.04, std(C.bone, 0.4), 0, 1.25, 0.43, 0.02);

    const mon = new THREE.Group();
    mon.position.set(1.7, 0, -1.0);
    mon.rotation.y = -0.4;
    g.add(mon);
    rbox(mon, 2.7, 1.75, 0.14, std(C.dark, 0.5, 0.2), 0, 1.6, 0, 0.08);
    screenPlane(mon, 2.5, 1.55, textTexture(renderer, 1024, 640, drawTerminal), 0, 1.6, 0.075);
    cyl(mon, 0.08, 0.08, 0.75, std(C.slate, 0.5, 0.3), 0, 0.4, 0, 16);
    rbox(mon, 1.2, 0.08, 0.7, std(C.slate, 0.5, 0.3), 0, 0.04, 0, 0.03);

    const keyG = new THREE.Group();
    keyG.position.set(-1.9, 0.1, 1.5);
    keyG.rotation.y = 0.6;
    g.add(keyG);
    const keyMat = std(C.silver, 0.3, 0.5);
    torus(keyG, 0.24, 0.07, keyMat, 0, 0, 0).rotation.x = Math.PI / 2;
    bx(keyG, 0.95, 0.1, 0.1, keyMat, 0.7, 0, 0);
    bx(keyG, 0.1, 0.1, 0.22, keyMat, 1.05, 0, 0.1);
    bx(keyG, 0.1, 0.1, 0.16, keyMat, 1.2, 0, 0.08);
    anims.push((t) => {
      lock.rotation.y = Math.sin(t * 0.6) * 0.18;
      keyG.position.y = 0.1 + Math.sin(t * 1.5) * 0.04;
    });
  }

  // ======================================================
  // 4. Now: AdaptiveMusic, a turntable, speaker and equaliser
  // ======================================================
  {
    const g = stations[4];
    const wood = std(C.wood, 0.55);
    const tt = new THREE.Group();
    tt.position.set(-0.2, 0, 0.5);
    g.add(tt);
    rbox(tt, 3.4, 0.35, 2.6, wood, 0, 0.175, 0, 0.08);
    cyl(tt, 1.05, 1.05, 0.08, std(C.dark, 0.4, 0.4), -0.4, 0.39, 0, 48);
    const record = new THREE.Group();
    record.position.set(-0.4, 0.45, 0);
    tt.add(record);
    cyl(record, 0.95, 0.95, 0.04, std("#0a0a0d", 0.25), 0, 0, 0, 64);
    [0.5, 0.68, 0.84].forEach((r) => {
      const ring = torus(record, r, 0.008, std("#2a2c33", 0.5), 0, 0.022, 0);
      ring.rotation.x = Math.PI / 2;
      ring.castShadow = false;
    });
    cyl(record, 0.3, 0.3, 0.05, std(C.red, 0.4), 0, 0.01, 0, 40);
    cyl(record, 0.04, 0.04, 0.09, std(C.silver, 0.3, 0.6), 0, 0.03, 0, 12);
    cyl(tt, 0.15, 0.15, 0.16, std(C.silver, 0.3, 0.5), 1.25, 0.43, -0.8, 24);
    between(tt, [1.25, 0.55, -0.8], [0.25, 0.52, 0.1], 0.04, std(C.silver, 0.3, 0.5));
    rbox(tt, 0.3, 0.08, 0.2, std(C.dark, 0.5), 0.22, 0.52, 0.12, 0.03);

    const spk = new THREE.Group();
    spk.position.set(2.2, 0, -0.9);
    g.add(spk);
    rbox(spk, 1.4, 2.4, 1.1, std(C.dark, 0.6, 0.1), 0, 1.2, 0, 0.12);
    const woofer = new THREE.Group();
    woofer.position.set(0, 0.85, 0.56);
    spk.add(woofer);
    cyl(woofer, 0.45, 0.45, 0.1, std("#1b1b20", 0.7), 0, 0, 0, 40).rotation.x = Math.PI / 2;
    torus(woofer, 0.45, 0.04, std(C.bone, 0.5), 0, 0, 0.04);
    ball(woofer, 0.16, std(C.red, 0.4), 0, 0, 0.06).scale.z = 0.5;
    const tweet = new THREE.Group();
    tweet.position.set(0, 1.78, 0.56);
    spk.add(tweet);
    torus(tweet, 0.2, 0.035, std(C.bone, 0.5), 0, 0, 0.02);
    ball(tweet, 0.14, std("#1b1b20", 0.7), 0, 0, 0).scale.z = 0.4;

    const eq = new THREE.Group();
    eq.position.set(-1.9, 0, 1.3);
    g.add(eq);
    const bars = [];
    for (let i = 0; i < 8; i++) {
      bars.push(bx(eq, 0.26, 1, 0.26, std(i % 2 ? C.bone : C.red, 0.4), (i - 3.5) * 0.3, 0.5, 0));
    }

    const stand = new THREE.Group();
    stand.position.set(1.5, 0, 1.6);
    g.add(stand);
    cyl(stand, 0.42, 0.45, 0.08, std(C.slate, 0.5, 0.3), 0, 0.04, 0);
    cyl(stand, 0.05, 0.05, 1.55, std(C.silver, 0.3, 0.5), 0, 0.8, 0, 16);
    const hp = headphones(0.9);
    hp.position.set(0, 1.1, 0);
    stand.add(hp);

    noteField(g, C.red, 5, 2.0, 2.2);
    anims.push((t) => {
      record.rotation.y = -t * 1.2;
      bars.forEach((b, i) => {
        const h = 0.5 + (Math.sin(t * 3 + i * 0.9) * 0.5 + 0.5) * 1.5;
        b.scale.y = h;
        b.position.y = h / 2;
      });
      const pulse = 1 + Math.max(0, Math.sin(t * 6)) * 0.08;
      woofer.scale.set(pulse, pulse, 1);
    });
  }

  // ======================================================
  // 5. About: an ID card on a lanyard
  // ======================================================
  {
    const g = stations[5];
    const idG = new THREE.Group();
    idG.position.set(0, 2.4, 0);
    g.add(idG);
    rbox(idG, 2.4, 3.4, 0.1, std("#f4eee6", 0.6), 0, 0, 0, 0.12);
    screenPlane(idG, 2.3, 3.3, textTexture(renderer, 600, 850, drawId), 0, 0, 0.056);
    rbox(idG, 0.5, 0.22, 0.14, std(C.silver, 0.3, 0.6), 0, 1.78, 0, 0.05);
    bx(idG, 0.3, 3.6, 0.04, std(C.redDeep, 0.7), 0, 3.7, 0);
    const orb = ball(g, 0.25, std(C.red, 0.4), 2.3, 1.2, -0.6);
    const orb2 = ball(g, 0.16, std(C.bone, 0.4), -2.3, 2.9, -0.4);
    anims.push((t) => {
      idG.rotation.y = Math.sin(t * 0.6) * 0.25;
      idG.rotation.z = Math.sin(t * 0.9) * 0.03;
      idG.position.y = 2.4 + Math.sin(t * 1.1) * 0.06;
      orb.position.y = 1.2 + Math.sin(t * 1.3) * 0.15;
      orb2.position.y = 2.9 + Math.sin(t * 1.7) * 0.15;
    });
  }

  // ======================================================
  // 6. Projects: three monitors
  // ======================================================
  {
    const g = stations[6];
    const m1 = monitor(g, textTexture(renderer, 1024, 640, drawResolve), -2.3, 0.3, 0.35, 0.92);
    const m2 = monitor(g, textTexture(renderer, 1024, 640, drawTerminal), 0, -0.3, 0, 1.08);
    const m3 = monitor(g, textTexture(renderer, 1024, 640, drawMusicUi), 2.3, 0.3, -0.35, 0.92);
    anims.push((t) => {
      [m1, m2, m3].forEach((m, i) => {
        m.position.y = Math.sin(t * 1.1 + i * 2) * 0.05;
      });
    });
  }

  // ======================================================
  // 7. Demo: a mixing console
  // ======================================================
  {
    const g = stations[7];
    const con = new THREE.Group();
    con.position.set(0, 0, 0.4);
    con.rotation.x = -0.12;
    g.add(con);
    rbox(con, 4.8, 0.6, 2.8, std(C.slate, 0.5, 0.2), 0, 0.35, 0, 0.12);
    const faders = [];
    for (let i = 0; i < 6; i++) {
      const x = -1.8 + i * 0.72;
      bx(con, 0.1, 0.02, 1.1, std(C.dark, 0.6), x, 0.66, -0.55);
      faders.push(rbox(con, 0.34, 0.14, 0.2, std(i % 2 ? C.bone : C.red, 0.4), x, 0.74, -0.55, 0.04));
    }
    const knobs = [];
    for (let i = 0; i < 4; i++) {
      const k = new THREE.Group();
      k.position.set(-1.7 + i * 0.9, 0.66, 0.65);
      con.add(k);
      cyl(k, 0.24, 0.26, 0.2, std(C.graphite, 0.5, 0.3), 0, 0.1, 0, 28);
      bx(k, 0.05, 0.03, 0.2, std(C.red, 0.4), 0, 0.215, -0.08);
      knobs.push(k);
    }
    cyl(con, 0.5, 0.5, 0.14, std(C.red, 0.4), 1.75, 0.68, 0.65, 40);
    const tri = new THREE.Shape();
    tri.moveTo(-0.14, -0.2);
    tri.lineTo(-0.14, 0.2);
    tri.lineTo(0.22, 0);
    tri.closePath();
    const play = put(con, new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: false }), std(C.bone, 0.4), 1.75, 0.76, 0.65);
    play.rotation.x = -Math.PI / 2;
    noteField(g, C.red, 5, 1.6, 2.4);
    anims.push((t) => {
      faders.forEach((f, i) => {
        f.position.z = -0.55 + Math.sin(t * 1.6 + i * 1.1) * 0.35;
      });
      knobs.forEach((k, i) => {
        k.rotation.y = Math.sin(t * 0.8 + i) * 1.2;
      });
    });
  }

  // ======================================================
  // 8. Skills: cubes orbiting a core
  // ======================================================
  {
    const g = stations[8];
    const labels = ["Java", "Python", "SQL", "TypeScript", "Next.js", "React", "Tailwind", "FastAPI"];
    const core = put(g, new THREE.IcosahedronGeometry(0.7, 1), std(C.red, 0.3, 0.1, { emissive: C.redDeep, emissiveIntensity: 0.7 }), 0, 1.9, 0);
    const cubes = labels.map((l, i) => {
      const tex = textTexture(renderer, 256, 256, drawSkill(l, i % 2 === 0));
      const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
      const geo = new RoundedBoxGeometry(1.05, 1.05, 1.05, 4, 0.1);
      const mesh = new THREE.Mesh(geo, [m, m, m, m, m, m]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      return mesh;
    });
    anims.push((t) => {
      core.rotation.y = t * 0.4;
      core.rotation.x = t * 0.2;
      cubes.forEach((c, i) => {
        const a = t * 0.35 + (i * Math.PI * 2) / cubes.length;
        c.position.set(Math.cos(a) * 2.5, 1.9 + Math.sin(t + i) * 0.25, Math.sin(a) * 2.5);
        c.rotation.y = Math.PI / 2 - a;
        c.rotation.x = Math.sin(t * 0.7 + i) * 0.12;
      });
    });
  }

  // ======================================================
  // 9. Problem solving: a podium and a trophy
  // ======================================================
  {
    const g = stations[9];
    const stone = std("#3a3d45", 0.6);
    const steps = [
      { x: -1.7, h: 1.5, name: "CodeChef", rating: "1421" },
      { x: 0, h: 2.0, name: "LeetCode", rating: "1583" },
      { x: 1.7, h: 1.0, name: "Codeforces", rating: "1236" },
    ];
    steps.forEach((s) => {
      rbox(g, 1.5, s.h, 1.3, stone, s.x, s.h / 2, 0, 0.06);
      screenPlane(g, 1.3, 0.65, textTexture(renderer, 512, 256, drawPodium(s.name, s.rating)), s.x, s.h * 0.55, 0.66);
    });
    const trophy = new THREE.Group();
    trophy.position.set(0, 2.0, 0);
    trophy.scale.setScalar(0.85);
    g.add(trophy);
    const silver = std(C.silver, 0.25, 0.5);
    const pts = [
      [0.0, 0.0], [0.42, 0.0], [0.42, 0.1], [0.16, 0.16], [0.12, 0.55],
      [0.5, 0.85], [0.62, 1.45], [0.0, 1.45],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    put(trophy, new THREE.LatheGeometry(pts, 40), silver);
    [-1, 1].forEach((s) => {
      torus(trophy, 0.3, 0.05, silver, s * 0.62, 1.1, 0, Math.PI).rotation.z = -s * Math.PI / 2;
    });
    ball(trophy, 0.12, std(C.red, 0.4), 0, 1.15, 0.6);
    anims.push((t) => {
      trophy.rotation.y = Math.sin(t * 0.7) * 0.4;
      trophy.position.y = 2.0 + Math.sin(t * 1.2) * 0.04;
    });
  }

  // ======================================================
  // 10. Certificates: a ring of framed certificates
  // ======================================================
  {
    const g = stations[10];
    const ring = new THREE.Group();
    ring.position.set(0, 1.7, 0);
    g.add(ring);
    const certs = [
      ["Programming in Java", "IIT Kharagpur", "Jan to Apr 2025", true],
      ["Data Structures and Algorithms using Java", "IIT Kharagpur", "Jul to Oct 2025", false],
      ["Cryptography and Network Security", "IIT Kharagpur", "Jan to Apr 2026", true],
      ["Introduction to Machine Learning", "IIT Madras", "Jul to Oct 2026", false],
    ];
    certs.forEach(([title, issuer, term, elite], i) => {
      const a = (i * Math.PI) / 2;
      const f = new THREE.Group();
      f.position.set(Math.sin(a) * 2.3, 0, Math.cos(a) * 2.3);
      f.rotation.y = a;
      ring.add(f);
      rbox(f, 1.9, 1.35, 0.1, std("#1a1214", 0.5, 0.2), 0, 0, 0, 0.05);
      screenPlane(f, 1.7, 1.2, textTexture(renderer, 640, 450, drawCert(title, issuer, term, elite)), 0, 0, 0.056);
    });
    anims.push((t) => {
      ring.rotation.y = t * 0.22;
      ring.position.y = 1.7 + Math.sin(t * 0.9) * 0.05;
    });
  }

  // ======================================================
  // 11. Contact: an envelope and a paper plane
  // ======================================================
  {
    const g = stations[11];
    cyl(g, 1.7, 1.8, 0.3, std(C.slate, 0.6), 0, 0.15, 0, 48);
    const env = new THREE.Group();
    env.position.set(0, 0.45, 0.2);
    env.rotation.y = -0.25;
    g.add(env);
    rbox(env, 3.0, 0.16, 2.0, std(C.bone, 0.7), 0, 0.08, 0, 0.04);
    const shape = new THREE.Shape();
    shape.moveTo(-1.5, 1.0);
    shape.lineTo(1.5, 1.0);
    shape.lineTo(0, -0.1);
    shape.closePath();
    put(env, new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), std("#d8cdbd", 0.7), 0, 0.165, 0).rotation.x = -Math.PI / 2;
    cyl(env, 0.17, 0.17, 0.04, std(C.red, 0.4), 0, 0.23, 0.0, 28);

    const at = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({ map: textTexture(renderer, 512, 512, drawAt), transparent: true })
    );
    at.position.set(0, 2.6, 0);
    g.add(at);

    const plane = new THREE.Group();
    g.add(plane);
    const pm = put(plane, new THREE.ConeGeometry(0.26, 1.0, 3), std(C.bone, 0.5), 0, 0, 0);
    pm.rotation.z = -Math.PI / 2;
    pm.scale.set(1, 1, 0.35);
    bx(plane, 0.9, 0.03, 0.01, std(C.red, 0.5), -0.05, 0, 0).castShadow = false;

    anims.push((t) => {
      const a = t * 0.6;
      plane.position.set(Math.cos(a) * 2.4, 1.6 + Math.sin(t * 1.3) * 0.2, Math.sin(a) * 2.4);
      plane.rotation.y = -a - Math.PI / 2 + Math.PI;
      plane.rotation.z = Math.sin(t * 1.3) * 0.15;
      at.quaternion.copy(camera.quaternion);
    });
  }

  // ---- camera ----
  const posV = new THREE.Vector3();
  const lookV = new THREE.Vector3();
  const par = { x: 0, y: 0 };
  let width = 1;
  let height = 1;

  function place(u) {
    const last = SHOTS.length - 1;
    const uu = Math.min(last, Math.max(0, u));
    const i = Math.min(last - 1, Math.floor(uu));
    const w = ease(uu - i);
    const t = (i + w) / last;
    posCurve.getPoint(t, posV);
    lookCurve.getPoint(t, lookV);
    return SHOTS[i].shift + (SHOTS[i + 1].shift - SHOTS[i].shift) * w;
  }

  return {
    resize(w, h) {
      if (!w || !h) return;
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect >= 1.3 ? 42 : Math.min(84, (2 * Math.atan(0.56 / aspect) * 180) / Math.PI);
      camera.updateProjectionMatrix();
    },
    // u runs from 0 to SHOTS.length - 1. pointer is in the range -1 to 1.
    render(u, time, pointer) {
      const shift = place(u);
      par.x += (pointer.x - par.x) * 0.05;
      par.y += (pointer.y - par.y) * 0.05;
      camera.position.set(posV.x + par.x * 0.25, posV.y - par.y * 0.15, posV.z);
      camera.lookAt(lookV);

      // Wide screens: push the scene sideways so the text has room. Phones: lift it up.
      const wide = width >= 1024 && width / height >= 1.1;
      camera.setViewOffset(width, height, wide ? -shift * width : 0, wide ? 0 : height * 0.1, width, height);

      key.position.set(lookV.x + 5, lookV.y + 9, lookV.z + 7);
      key.target.position.copy(lookV);
      rim.position.set(lookV.x - 6, lookV.y + 3, lookV.z - 5);
      rim.target.position.copy(lookV);

      anims.forEach((fn) => fn(time));
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const list = Array.isArray(o.material) ? o.material : [o.material];
          list.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    },
  };
}
