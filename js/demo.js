/* Prompt → Agent → layer-by-layer print simulation (mocked, no backend) */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';

const $ = s => document.querySelector(s);
const canvas = $('#demoCanvas'), stage = canvas.parentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(3.6, 2.7, 4.6);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.75, 0);
controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = 0.5; controls.maxPolarAngle = 1.45;
controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.6;

scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c4, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(3, 6, 4); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
scene.add(sun);
const fill = new THREE.DirectionalLight(0xf3ffd9, 0.6); fill.position.set(-4, 2, -2); scene.add(fill);

/* ---------- Build plate ---------- */
const base = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.1, 3.3), new THREE.MeshStandardMaterial({ color: 0xcfcdc8, metalness: .55, roughness: .35 }));
base.position.y = -0.15; scene.add(base);
const plate = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 3.1), new THREE.MeshStandardMaterial({ color: 0x2a2927, roughness: .7 }));
plate.position.y = -0.05; plate.receiveShadow = true; scene.add(plate);
const grid = new THREE.GridHelper(3.3, 33, 0x5a5853, 0x3b3a37); grid.position.y = 0.002; scene.add(grid);

/* ---------- Clipping planes: solid below h, wire above h ---------- */
const H = { value: 0 };                                   // current print height (world y)
const below = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); // keep y <= h
const above = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);  // keep y >= h
const genCap = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99); // wire "generation" sweep
const setH = h => { H.value = h; below.constant = h; above.constant = -h; };

const solidMat = new THREE.MeshStandardMaterial({ color: 0xefebe3, roughness: .82, side: THREE.DoubleSide, clippingPlanes: [below], clipShadows: true });
solidMat.onBeforeCompile = sh => {
  sh.uniforms.uH = H;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vWy;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvWy = (modelMatrix * vec4(transformed, 1.0)).y;');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vWy;\nuniform float uH;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb *= 0.955 + 0.045 * sin(vWy * 300.0);         // layer lines
      float hot = 1.0 - smoothstep(0.0, 0.025, uH - vWy);           // freshly extruded layer
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.94, 0.41), hot * 0.85);`);
};

const wireMat = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color('#9ccc2c') }, uGrid: { value: new THREE.Vector2(36, 14) }, uOpacity: { value: 1 } },
  vertexShader: `#include <common>
    #include <clipping_planes_pars_vertex>
    varying vec2 vUv;
    void main() {
      vUv = uv;
      #include <begin_vertex>
      #include <project_vertex>
      #include <clipping_planes_vertex>
    }`,
  fragmentShader: `#include <common>
    #include <clipping_planes_pars_fragment>
    uniform vec3 uColor; uniform vec2 uGrid; uniform float uOpacity;
    varying vec2 vUv;
    void main() {
      #include <clipping_planes_fragment>
      vec2 g = vUv * uGrid;
      vec2 a = abs(fract(g - 0.5) - 0.5) / fwidth(g);
      float line = 1.0 - min(min(a.x, a.y), 1.0);
      if (line < 0.03) discard;
      gl_FragColor = vec4(uColor, line * uOpacity);
    }`,
  clipping: true, transparent: true, side: THREE.DoubleSide, depthWrite: false,
  clippingPlanes: [above, genCap],
});

/* ---------- Procedural "generated" models ---------- */
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const MODELS = {
  chair: {
    name: 'Wavy chair', grid: [40, 14], keys: ['chair', 'seat', '椅', '凳'],
    spec: { size: '120 × 96 × 140 mm', wall: '1.6 mm', time: '3h 42m', fil: 'PLA · 86 g' },
    fix: 'closed 12 holes · thickened 3 thin walls to 1.6mm',
    geo: () => {
      const c = new THREE.CatmullRomCurve3([V(-0.95, 1.6), V(-0.88, 1.2), V(-0.68, 0.78), V(-0.25, 0.56), V(0.25, 0.58), V(0.68, 0.66), V(0.95, 0.45), V(0.82, 0.1), V(0.4, 0.02), V(-0.05, 0.2), V(-0.5, 0.07), V(-0.9, 0.01)], false, 'centripetal');
      return new ParametricGeometry((u, v, t) => {
        const p = c.getPoint(u);
        t.set(p.x, p.y + 0.03 * Math.sin(v * Math.PI) * Math.sin(u * 9), (v - .5) * 1.2);
      }, 180, 24);
    },
  },
  vase: {
    name: 'Ripple vase', grid: [48, 18], keys: ['vase', 'pot', 'flower', '花瓶', '瓶'],
    spec: { size: '90 × 90 × 180 mm', wall: '1.2 mm', time: '2h 15m', fil: 'PETG · 54 g' },
    fix: 'set vase-mode wall 1.2mm · added 0.8mm base',
    geo: () => new ParametricGeometry((u, v, t) => {
      const a = u * Math.PI * 2, y = v * 1.75;
      const r = 0.36 + 0.2 * Math.sin(v * Math.PI * 1.15 + 0.25) + 0.035 * Math.sin(a * 14 + v * 12);
      t.set(Math.cos(a) * r, y, Math.sin(a) * r);
    }, 160, 70),
  },
  planter: {
    name: 'Twisted planter', grid: [36, 14], keys: ['planter', 'hex', 'cactus', 'succulent', '盆', '六边'],
    spec: { size: '100 × 100 × 100 mm', wall: '2.0 mm', time: '2h 58m', fil: 'PLA · 72 g' },
    fix: 'added drainage hole · unified normals',
    geo: () => new ParametricGeometry((u, v, t) => {
      const a = u * Math.PI * 2, y = v * 1.3, tw = v * 1.1, seg = Math.PI / 3;
      const k = ((a + tw) % seg + seg) % seg - seg / 2;
      const R = (0.62 - 0.12 * v + 0.08 * v * v) * Math.cos(Math.PI / 6) / Math.cos(k);
      t.set(Math.cos(a) * R, y, Math.sin(a) * R);
    }, 180, 50),
  },
  knot: {
    name: 'Knot sculpture', grid: [110, 8], keys: ['knot', 'sculpture', 'abstract', 'art', '雕塑', '结'],
    spec: { size: '110 × 110 × 120 mm', wall: 'solid · 15%', time: '4h 06m', fil: 'PLA · 98 g' },
    fix: 'removed self-intersections · auto supports 7%',
    geo: () => new THREE.TorusKnotGeometry(0.5, 0.17, 260, 28, 2, 3).rotateX(Math.PI / 2.3),
  },
};
const ORDER = Object.keys(MODELS);

let solid, wire, top = 1;
function build(key) {
  if (solid) { scene.remove(solid, wire); solid.geometry.dispose(); }
  const m = MODELS[key], g = m.geo();
  g.computeBoundingBox();
  const b = g.boundingBox, size = b.getSize(new THREE.Vector3());
  const s = Math.min(2.2 / Math.max(size.x, size.z), 1.75 / size.y);
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2).scale(s, s, s);
  g.computeVertexNormals(); g.computeBoundingBox();
  top = g.boundingBox.max.y;
  solid = new THREE.Mesh(g, solidMat); solid.castShadow = true;
  wire = new THREE.Mesh(g, wireMat); wire.renderOrder = 2;
  wireMat.uniforms.uGrid.value.set(...m.grid);
  scene.add(solid, wire);
  $('#hudModel').textContent = m.name;
  $('#hudTotal').textContent = Math.round(top * 140);
}

/* ---------- Print head + gantry ---------- */
const head = new THREE.Group();
const white = new THREE.MeshStandardMaterial({ color: 0xf2f1ee, roughness: .5 });
const dark = new THREE.MeshStandardMaterial({ color: 0x3a3936, roughness: .6 });
const steel = new THREE.MeshStandardMaterial({ color: 0xd9d8d4, metalness: .8, roughness: .25 });
const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.34), white); body.position.y = 0.34; body.castShadow = true;
const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 32), dark); fan.rotation.x = Math.PI / 2; fan.position.set(0, 0.33, 0.175);
const block = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), steel); block.position.y = 0.12;
const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 20), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: .9, roughness: .3 }));
nozzle.rotation.x = Math.PI; nozzle.position.y = 0.04;
const tip = new THREE.PointLight(0xcdf069, 0, 0.6); tip.position.y = 0.0;
head.add(body, fan, block, nozzle, tip);
const rails = new THREE.Group();
[-0.06, 0.06].forEach(dy => {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.4, 16), steel);
  r.rotation.z = Math.PI / 2; r.position.set(0, 0.36 + dy * 2, -0.26); rails.add(r);
});
scene.add(head, rails);

/* ---------- UI wiring ---------- */
const range = $('#layerRange'), hudLayer = $('#hudLayer');
const statusEl = $('#demoStatus'), statusText = $('#demoStatusText');
const logList = $('#logList'), logTime = $('#logTime');
let current = 'chair', printing = false, runId = 0, t0 = 0, headPhase = 0;

function syncHud() {
  const p = top ? H.value / top : 0;
  range.value = Math.round(p * 1000);
  range.style.setProperty('--p', (p * 100).toFixed(1) + '%');
  hudLayer.textContent = Math.round(p * top * 140);
}
range.addEventListener('input', () => { runId++; printing = false; setH(range.value / 1000 * top); genCap.constant = 99; setStatus('Scrubbing layers', true); syncHud(); });

function setStatus(t, idle = false) { statusText.textContent = t; statusEl.classList.toggle('is-idle', idle); }
function log(html, cls = '') { const li = document.createElement('li'); li.className = cls; li.innerHTML = html; logList.append(li); return li; }
const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
const tween = (dur, fn) => new Promise(res => {
  if (reduce) { fn(1); return res(); }
  const s = performance.now();
  const f = now => { const p = Math.min(1, (now - s) / dur); fn(p); p < 1 ? requestAnimationFrame(f) : res(); };
  requestAnimationFrame(f);
});

function pick(prompt) {
  const p = prompt.toLowerCase();
  for (const k of ORDER) if (MODELS[k].keys.some(w => p.includes(w))) return { key: k, exact: true };
  let h = 0; for (const c of p) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { key: ORDER[h % ORDER.length], exact: false };
}

async function run(prompt) {
  const id = ++runId; const alive = () => id === runId;
  const { key, exact } = pick(prompt || 'chair');
  current = key; const m = MODELS[key];
  document.querySelectorAll('#demoChips .chip').forEach(c => c.setAttribute('aria-pressed', pick(c.dataset.p).key === key && exact));
  logList.innerHTML = ''; t0 = performance.now(); printing = false;
  build(key); setH(0); genCap.constant = 0; syncHud();
  Object.entries(m.spec).forEach(([k, v]) => { document.querySelector(`[data-spec="${k}"]`).textContent = '—'; });

  setStatus('Understanding prompt');
  let li = log(`Parsing <em>“${escapeHtml(prompt)}”</em>`, 'run'); await sleep(700); if (!alive()) return;
  li.className = 'ok'; li.innerHTML = exact ? `Intent: <em>${m.name.toLowerCase()}</em> · printable · desk scale` : `Closest demo match: <em>${m.name}</em>`;

  setStatus('Generating mesh');
  li = log('Generating 3D mesh…', 'run');
  await tween(1500, p => { genCap.constant = p * (top + 0.05); }); if (!alive()) return;
  li.className = 'ok'; li.innerHTML = `Mesh ready · <em>${(solid.geometry.index ? solid.geometry.index.count / 3 : 0).toLocaleString()} tris</em>`;

  setStatus('Auto-fixing');
  li = log('Checking printability…', 'run'); await sleep(900); if (!alive()) return;
  li.className = 'ok'; li.innerHTML = `Auto-fix: <em>${m.fix}</em>`;

  li = log('Slicing · 0.2mm layers', 'run'); await sleep(700); if (!alive()) return;
  li.className = 'ok'; li.innerHTML = `Sliced · <em>${Math.round(top * 140)} layers</em> → sent to printer`;
  Object.entries(m.spec).forEach(([k, v]) => { document.querySelector(`[data-spec="${k}"]`).textContent = v; });

  setStatus('Printing'); printing = true;
  li = log('Printing layer by layer…', 'run');
  await tween(6500, p => { if (alive() && printing) { setH(p * top); syncHud(); } });
  if (!alive() || !printing) return;
  printing = false; li.className = 'ok'; li.innerHTML = '<em>Print complete.</em> Pick it up at Booth B10 →';
  setStatus('Done · ' + ((performance.now() - t0) / 1000).toFixed(1) + 's (simulated)', true);
}
const escapeHtml = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

$('#demoForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#demoInput').value.trim() || $('#demoInput').placeholder;
  run(v);
});
document.querySelectorAll('#demoChips .chip').forEach(c => c.addEventListener('click', () => { $('#demoInput').value = c.dataset.p; run(c.dataset.p); }));

/* ---------- Resize + loop (only while visible) ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  // fit a ~3.8 × 3.0 box (plate + part + head) regardless of panel aspect
  const v = THREE.MathUtils.degToRad(camera.fov) / 2, hz = Math.atan(Math.tan(v) * camera.aspect);
  const dist = Math.max(3.0 / (2 * Math.tan(v)), 3.8 / (2 * Math.tan(hz))) + 1.4;
  const dir = camera.position.clone().sub(controls.target).normalize();
  camera.position.copy(controls.target).addScaledVector(dir, dist);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage); resize();

let visible = false, started = false, last = performance.now(), headY = 1.5;
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && !started) { started = true; run('Make a wavy chair, ready to print.'); }
  if (visible) requestAnimationFrame(loop);
}, { threshold: .25 }).observe(stage);

// idle preview before first run
build('chair'); setH(top * .62); genCap.constant = 99; syncHud(); setStatus('Ready', true);

function loop(now) {
  if (!visible) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  controls.update();
  // print head follows current layer and scans across the part
  headPhase += dt * (printing ? 9 : 1.2);
  const hb = solid.geometry.boundingBox;
  const hx = Math.sin(headPhase) * hb.max.x * .8, hz = Math.cos(headPhase * .7) * hb.max.z * .6;
  // park above the part while the Agent is still generating; follow the layer once printing
  const target = (printing || H.value > 0) ? H.value + 0.005 : top + 0.35;
  headY += (target - headY) * Math.min(1, dt * 8);
  head.position.set(hx, headY, hz);
  rails.position.y = headY;
  tip.intensity = printing ? 1.2 : 0;
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
