/* Auto Split — interactive demo on the Meshy splitter horse.
   Before the split we show the uncut model (horse-whole.glb, no seams); the visitor types
   how to split it, and we regroup the 11 pre-segmented parts (horse-split.glb) to match the
   words, then let them spread the parts out or lay them on a plate. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/* The Auto Split horse from meshy.ai/3d-tools/3d-model-splitter (full-resolution
   split.glb from cdn.meshy.ai; 11 parts, each in its Meshy segment colour). */
const MODEL_URL = 'assets/models/horse-split.glb';
const WHOLE_URL = 'assets/models/horse-whole.glb';
const PART_NAMES = {
  mesh_0: ['base', '底座', 'Base'], mesh_1: ['leg-rh', '右后腿', 'Right hind leg'], mesh_2: ['tail', '尾巴', 'Tail'],
  mesh_3: ['leg-rf', '右前腿', 'Right foreleg'], mesh_4: ['leg-lf', '左前腿', 'Left foreleg'], mesh_5: ['leg-lh', '左后腿', 'Left hind leg'],
  mesh_6: ['ear-l', '左耳', 'Left ear'], mesh_7: ['ear-r', '右耳', 'Right ear'], mesh_8: ['mane', '鬃毛', 'Mane'],
  mesh_9: ['body', '身体', 'Body'], mesh_10: ['head', '头', 'Head'],
};

const $ = s => document.querySelector(s);
const stage = $('#splitStage'), canvas = $('#splitCanvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ui = {
  loader: $('#splitLoader'), count: $('#splitModel'), list: $('#partsList'), note: $('#partsNote'),
  steps: [...document.querySelectorAll('.sx__step')], bar: $('.sx__steps'), go: $('#splitGo'),
  ask: $('#splitAsk'), input: $('#splitPrompt'), sugg: [...document.querySelectorAll('.sx__sugg button')], again: $('#splitAgain'),
};
const isEn = () => document.documentElement.lang === 'en';
const pname = p => (isEn() ? p.en : p.zh);
function setCount() {
  if (!parts.length) { ui.count.textContent = isEn() ? 'Loading model…' : '模型加载中…'; return; }
  ui.count.textContent = split ? (isEn() ? `Split into ${groups.length} parts` : `已拆成 ${groups.length} 件`) : (isEn() ? 'Whole model · 1 part' : '完整模型 · 1 件');
}

/* ---------- scene ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(3.4, 2.4, 5.6);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.95, 0);
controls.enableDamping = true; controls.enablePan = false; controls.enableZoom = false;
controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.5;
controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.7;
controls.addEventListener('start', () => { controls.autoRotate = false; });

scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b4a8, 0.75));
const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(3, 6, 4); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;   // no striping (shadow acne) on flat tops
Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5 });
scene.add(key);
const rim = new THREE.DirectionalLight(0xf1ffd6, 0.6); rim.position.set(-4, 3, -3); scene.add(rim);

// build plate (same language as the hero printer)
const plate = new THREE.Group();
const pBase = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.08, 3.9), new THREE.MeshStandardMaterial({ color: 0xd6d4cf, metalness: .55, roughness: .35 }));
pBase.position.y = -0.11;
const pTop = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.06, 3.7), new THREE.MeshStandardMaterial({ color: 0x2a2927, roughness: .75 }));
pTop.position.y = -0.04; pTop.receiveShadow = true;
const pGrid = new THREE.GridHelper(3.5, 24, 0x585652, 0x3c3b38); pGrid.position.y = -0.008;
plate.add(pBase, pTop, pGrid); scene.add(plate);

// lime scan ring used during the split run
const scanMat = new THREE.MeshBasicMaterial({ color: 0xcdf069, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
const scan = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.12, 96), scanMat);
scan.rotation.x = -Math.PI / 2; scene.add(scan);
const scanDisc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 96), new THREE.MeshBasicMaterial({ color: 0xcdf069, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
scanDisc.rotation.x = -Math.PI / 2; scene.add(scanDisc);

/* ---------- state ---------- */
const model = new THREE.Group(); scene.add(model);
const RAW = new THREE.Color('#D8D4CB');
let parts = [], split = false, busy = false, view = 'assembled', explodeAmt = 0, selected = null, hovered = null;

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  fitCamera(); camera.updateProjectionMatrix();
}
function fitCamera() {
  const plateView = view === 'plate';
  const v = THREE.MathUtils.degToRad(camera.fov) / 2, hz = Math.atan(Math.tan(v) * camera.aspect);
  const pe = typeof plateExtent === 'number' ? plateExtent : 3.4;
  const exp = view === 'exploded';
  const fitW = plateView ? pe + 0.9 : exp ? 3.3 : 3.0, fitH = plateView ? pe * 0.75 + 0.6 : exp ? 3.3 : 2.6;
  camDist = Math.max(fitH / (2 * Math.tan(v)), fitW / (2 * Math.tan(hz))) + 0.5;
}
let camDist = 7, rootScale = 1, phiEase = 0;
new ResizeObserver(resize).observe(stage);

/* ---------- load ---------- */
let loadStarted = false;
function load() {
  if (loadStarted) return; loadStarted = true;
  setCount();
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(MODEL_URL, gltf => {
    const root = gltf.scene;
    // normalize: height 2.0, base on the plate, centered
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
    const s = 2.0 / size.y; root.scale.setScalar(s); rootScale = s;
    root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c2 = b2.getCenter(new THREE.Vector3());
    root.position.set(-c2.x, -b2.min.y, -c2.z);
    model.add(root); model.updateMatrixWorld(true);
    mc = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());
    model.visible = false;   // the uncut model stands in until the split runs

    root.traverse(o => {
      if (!o.isMesh) return;
      const nm = PART_NAMES[o.name];
      const ex = nm ? { zh: nm[1], en: nm[2], color: '#' + o.material.color.getHexString(), tris: o.geometry.index ? o.geometry.index.count / 3 : 0 } : (o.userData || {});
      if (nm) o.name = nm[0];
      if (o.geometry.hasAttribute('normal') === false) o.geometry.computeVertexNormals();
      o.material = new THREE.MeshStandardMaterial({ color: RAW.clone(), roughness: .78, metalness: 0, side: THREE.DoubleSide, transparent: true });
      o.castShadow = true; o.receiveShadow = true;
      o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();   // exact bounds for culling + picking
      const pb = new THREE.Box3().setFromObject(o);
      const center = pb.getCenter(new THREE.Vector3()), psize = pb.getSize(new THREE.Vector3());
      parts.push({
        key: o.name, zh: ex.zh, en: ex.en, color: new THREE.Color(ex.color || '#cccccc'), tris: ex.tris || 0,
        mesh: o, center, size: psize, minY: pb.min.y, box: pb.clone(), dir: new THREE.Vector3(), plate: new THREE.Vector3(), group: null, offset: new THREE.Vector3(), target: new THREE.Vector3(),
        home: o.position.clone(), ps: o.parent.getWorldScale(new THREE.Vector3()).x,
        visible: true, colorT: 0, ghost: 0,
      });
    });
    partsReady = true; ready();
  }, e => { if (e.total) ui.loader.firstElementChild.style.width = (e.loaded / e.total * 100).toFixed(0) + '%'; },
  () => { ui.count.textContent = isEn() ? 'Model failed to load' : '模型加载失败'; });

  new GLTFLoader().load(WHOLE_URL, gltf => {
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
    root.scale.setScalar(2.0 / size.y); root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c2 = b2.getCenter(new THREE.Vector3());
    root.position.set(-c2.x, -b2.min.y, -c2.z);
    root.traverse(o => {
      if (!o.isMesh) return;
      o.material = new THREE.MeshStandardMaterial({ color: RAW.clone(), roughness: .78, metalness: 0 });
      o.castShadow = true; o.receiveShadow = true;
    });
    whole.add(root); wholeReady = true; ready();
  });
}
let partsReady = false, wholeReady = false, mc = new THREE.Vector3();
const whole = new THREE.Group(); scene.add(whole);
function ready() {
  if (!partsReady || !wholeReady) return;
  ui.loader.hidden = true; setCount(); ui.go.disabled = false;
  // compile shaders + upload the meshes now (while the demo is still off screen), so the first
  // frame it's visible doesn't stall the page scroll
  const warm = () => { const v = model.visible; model.visible = true; try { renderer.compile(scene, camera); renderer.render(scene, camera); } catch (e) {} model.visible = v; };
  'requestIdleCallback' in window ? requestIdleCallback(warm, { timeout: 1500 }) : setTimeout(warm, 200);
}

/* plate layout: shelf-pack footprints into a roughly square block with clear gaps
   (like a slicer's auto-arrange), then size the plate to fit with a margin */
let plateExtent = 3.4;
function computePlateLayout() {
  const gap = 0.24;
  const area = groups.reduce((a, g) => a + (g.size.x + gap) * (g.size.z + gap), 0);
  const rowLimit = Math.max(Math.sqrt(area) * 1.15, ...groups.map(g => g.size.x));
  const items = [...groups].sort((a, b) => b.size.z - a.size.z);
  let x = 0, z = 0, rowD = 0, totW = 0; const placed = [];
  for (const g of items) {
    if (x > 0 && x + g.size.x > rowLimit) { x = 0; z += rowD + gap; rowD = 0; }
    placed.push({ g, cx: x + g.size.x / 2, cz: z + g.size.z / 2 });
    x += g.size.x + gap; rowD = Math.max(rowD, g.size.z); totW = Math.max(totW, x - gap);
  }
  const totD = z + rowD;
  for (const o of placed) {
    const d = new THREE.Vector3(o.cx - totW / 2 - o.g.center.x, -o.g.minY + 0.001, o.cz - totD / 2 - o.g.center.z);
    o.g.members.forEach(p => p.plate.copy(d));      // a group moves as one piece
  }
  plateExtent = Math.max(totW, totD);
  plate.scale.setScalar(Math.max(1, (plateExtent + 0.6) / 3.7));
  fitCamera();
}

/* ---------- words → groups ----------
   The model is already segmented into 11 parts; the visitor's sentence decides which
   of them come off as separate pieces. Anything not named stays on the body. */
const PALETTE = ['#D9705F', '#8C7BC4', '#7DB56A', '#E0B04F', '#5E9FC9', '#D38FB0', '#4FA89A', '#B9875C', '#7F95D6', '#A9C25A', '#E58A5C'];
const RX = {
  all: /全部|所有|每个|每一|都拆|最细|尽量|按部位|\ball\b|every|each part|by part|fully/i,
  base: /底座|底盘|底|\b(base|stand|pedestal)\b/i, head: /头|\bheads?\b/i, ear: /耳|\bears?\b/i, mane: /鬃|毛|\b(mane|hair)\b/i,
  tail: /尾|\btails?\b/i, legs: /腿|蹄|\b(legs?|hoof|hooves)\b/i,
};
const NAMES = {
  base: ['底座', 'Base'], head: ['头', 'Head'], tail: ['尾巴', 'Tail'], mane: ['鬃毛', 'Mane'],
  'ear-l': ['左耳', 'Left ear'], 'ear-r': ['右耳', 'Right ear'],
  'leg-lf': ['左前腿', 'Left foreleg'], 'leg-rf': ['右前腿', 'Right foreleg'], 'leg-lh': ['左后腿', 'Left hind leg'], 'leg-rh': ['右后腿', 'Right hind leg'],
};
function planFromText(text) {
  const t = (text || '').trim();
  const want = k => RX[k].test(t);
  const named = ['base', 'head', 'ear', 'mane', 'tail', 'legs'].filter(want);
  if (!t || want('all') || !named.length) return parts.map(p => [p.key]);       // full split
  const plan = [], used = new Set();
  const take = keys => { keys = keys.filter(k => !used.has(k)); keys.forEach(k => used.add(k)); if (keys.length) plan.push(keys); };
  if (want('base')) take(['base']);
  if (want('legs')) ['leg-lf', 'leg-rf', 'leg-lh', 'leg-rh'].forEach(k => take([k]));
  if (want('tail')) take(['tail']);
  if (want('ear')) { take(['ear-l']); take(['ear-r']); }
  if (want('mane')) take(['mane']);
  if (want('head')) take(['head', ...(want('ear') ? [] : ['ear-l', 'ear-r']), ...(want('mane') ? [] : ['mane'])]);
  take(parts.map(p => p.key).filter(k => k !== 'body').concat('body').filter(k => !used.has(k)));   // the rest stays together
  return plan;
}
let groups = [];
function buildGroups(plan) {
  const body = parts.find(p => p.key === 'body'); const pivot = body ? body.center.clone() : mc.clone();
  groups = plan.map((keys, i) => {
    const members = keys.map(k => parts.find(p => p.key === k)).filter(Boolean);
    const box = new THREE.Box3(); members.forEach(p => box.union(p.box));
    const center = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const isRest = keys.includes('body');
    let zh, en;
    if (keys.length === 1) [zh, en] = keys[0] === 'body' ? ['身体', 'Body'] : NAMES[keys[0]];
    else if (keys[0] === 'head') [zh, en] = ['头部', 'Head'];
    else if (isRest) [zh, en] = keys.includes('head') ? ['马', 'Horse'] : ['马身', 'Horse body'];
    // exploded view: every piece moves straight out from the body's centre by the same
    // proportion, so the horse keeps its shape with even gaps; all but the base lift a little
    const d = center.clone().sub(pivot);
    const dir = keys[0] === 'base' ? new THREE.Vector3() : new THREE.Vector3(d.x * .42, d.y * .38 + .22, d.z * .42);
    const g = { key: 'g' + i, zh, en, color: new THREE.Color(PALETTE[i % PALETTE.length]), members, center, size, minY: box.min.y, dir };
    members.forEach(p => { p.group = g; p.dir.copy(dir); p.color.copy(g.color); });
    return g;
  });
  computePlateLayout();
}

/* ---------- split run ---------- */
const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
const tween = (dur, fn) => new Promise(res => {
  if (reduce) { fn(1); return res(); }
  const t0 = performance.now();
  const f = now => { const p = Math.min(1, (now - t0) / dur); fn(p); p < 1 ? requestAnimationFrame(f) : res(); };
  requestAnimationFrame(f);
});

async function runSplit(text) {
  if (busy || !parts.length || split) return;
  busy = true; setBusy(true);
  select(null); ui.list.innerHTML = '';
  buildGroups(planFromText(text));
  whole.visible = false; model.visible = true;     // swap the uncut model for its parts
  parts.forEach(p => { p.colorT = 0; });
  ui.ask.hidden = true;
  // scan sweeps bottom → top; each piece takes its color as the ring passes
  const order = [...groups].sort((a, b) => a.minY - b.minY || a.center.y - b.center.y);
  let next = 0;
  scanMat.opacity = 0.9; scanDisc.material.opacity = 0.12;
  await tween(1800, p => {
    const y = -0.02 + p * 2.1; scan.position.y = scanDisc.position.y = y;
    while (next < order.length && order[next].center.y <= y) { light(order[next]); next++; }
  });
  while (next < order.length) light(order[next++]);
  scanMat.opacity = 0; scanDisc.material.opacity = 0;
  split = true; busy = false; setBusy(false); setCount();
  ui.bar.hidden = false; ui.note.hidden = false;
}
function light(g) { g.members.forEach(p => { p.colorT = 0.0001; }); addChip(g); }

function reset() {
  if (busy) return;
  split = false; select(null); hovered = null; ui.list.innerHTML = '';
  parts.forEach(p => { p.colorT = 0; p.dir.set(0, 0, 0); p.offset.set(0, 0, 0); });
  model.visible = false; whole.visible = true;
  setView('assembled'); markStep(1);
  ui.bar.hidden = true; ui.note.hidden = true; ui.ask.hidden = false; setCount();
  ui.input.focus({ preventScroll: true });
}

function addChip(g) {
  const li = document.createElement('li');
  li.dataset.key = g.key; li.dataset.i18nSkip = '';
  li.innerHTML = `<button type="button"><i style="--c:#${g.color.getHexString()}"></i><span></span></button>`;
  li.querySelector('span').textContent = pname(g);
  const btn = li.firstElementChild;
  btn.addEventListener('click', () => select(selected === g ? null : g));
  btn.addEventListener('mouseenter', () => { hovered = g; });
  btn.addEventListener('mouseleave', () => { if (hovered === g) hovered = null; });
  ui.list.append(li);
}
document.addEventListener('langchange', () => {
  [...ui.list.children].forEach(li => { const g = groups.find(x => x.key === li.dataset.key); if (g) li.querySelector('span').textContent = pname(g); });
  setCount();
});

function select(g) {
  selected = g;
  [...ui.list.children].forEach(li => li.classList.toggle('is-sel', !!g && li.dataset.key === g.key));
}

/* ---------- controls ---------- */
function setBusy(on) { ui.steps.forEach(b => b.disabled = on); ui.go.disabled = on; stage.classList.toggle('is-busy', on); }
function markStep(i) { ui.steps.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); }); }
function goStep(i) {
  if (busy || !split) return;
  markStep(i);
  if (i === 0) setView('assembled');
  if (i === 1) { explodeAmt = 1; setView('exploded'); stagger(); }
  if (i === 2) setView('plate');
}
ui.steps.forEach((b, i) => b.addEventListener('click', () => goStep(i)));
ui.ask.addEventListener('submit', async e => {
  e.preventDefault();
  if (busy || !parts.length) return;
  stage.classList.remove('is-hint');
  await runSplit(ui.input.value);   // nothing typed → split every part
  goStep(1);
});
ui.sugg.forEach(b => b.addEventListener('click', () => {
  ui.input.value = isEn() ? b.dataset.en : b.dataset.zh;
  ui.ask.requestSubmit();
}));
ui.again.addEventListener('click', reset);

function stagger() {
  const now = performance.now();
  const order = [...groups].sort((a, b) => a.dir.length() - b.dir.length());
  order.forEach((g, i) => g.members.forEach(p => { p.wait = now + i * 70; }));
}
function setView(v) {
  if (v !== view) phiEase = 1.2;
  view = v;
  if (v === 'assembled') explodeAmt = 0;
  fitCamera();
}

/* ---------- picking ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(parts.filter(p => p.visible).map(p => p.mesh), false)[0];
  return hit ? parts.find(p => p.mesh === hit.object) : null;
}
let down = null;
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (!down || !split) return;
  if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) { const p = pick(e); select(p ? p.group : null); }
  down = null;
});
canvas.addEventListener('pointermove', e => {
  if (!split || e.buttons) return;
  const p = pick(e); hovered = p ? p.group : null; canvas.style.cursor = hovered ? 'pointer' : 'grab';
});
canvas.addEventListener('pointerleave', () => { hovered = null; });

/* ---------- loop ---------- */
let visible = false, last = performance.now();
const tmpC = new THREE.Color();
function loop(now) {
  if (!visible) return;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const k = 1 - Math.pow(0.0015, dt);       // smooth follow

  for (const p of parts) {
    // position target per view
    if (now >= (p.wait || 0)) {
      if (view === 'plate') p.target.copy(p.plate);
      else p.target.copy(p.dir).multiplyScalar(explodeAmt);
    }
    p.offset.lerp(p.target, k);
    p.mesh.position.copy(p.offset).divideScalar(p.ps).add(p.home);   // offset is in world units; convert to the part's parent space

    // color: raw white → part color once split
    if (p.colorT > 0) p.colorT = Math.min(1, p.colorT + dt * 2.2);
    tmpC.copy(RAW).lerp(p.color, p.colorT);
    // ghost others while one part is selected
    const g = selected && selected !== p.group ? 1 : 0;
    p.ghost += (g - p.ghost) * k;
    p.mesh.material.color.copy(tmpC);
    p.mesh.material.opacity = 1 - p.ghost * 0.82;
    p.mesh.material.depthWrite = p.ghost < 0.5;
    const glow = (selected && selected === p.group ? 0.22 : 0) + (hovered && hovered === p.group ? 0.12 : 0);
    p.mesh.material.emissive.copy(p.color).multiplyScalar(glow);
  }

  // camera distance + target ease toward the current view
  const tgtY = view === 'plate' ? 0.15 : view === 'exploded' ? 1.25 : 0.95;
  controls.target.y += (tgtY - controls.target.y) * k;
  const off = camera.position.clone().sub(controls.target);
  const len = off.length(); off.setLength(len + (camDist - len) * k);
  if (phiEase > 0) {        // ease the viewing angle for ~1.2s after a view change, then leave it to the user
    phiEase -= dt;
    const sph = new THREE.Spherical().setFromVector3(off); sph.phi += ((view === 'plate' ? 0.48 : 1.3) - sph.phi) * k; off.setFromSpherical(sph);
  }
  camera.position.copy(controls.target).add(off);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// fetch + parse the two models while the visitor is still at the top of the page (idle time),
// not in the middle of a scroll; the observer is only a fallback for very fast scrolling
const idleLoad = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 600));
// …but never during the opening animation: parsing ~10MB of models there makes it stutter
const afterIntro = f => { if (!document.documentElement.classList.contains('intro-on')) return f(); let ran = false; const go = () => { if (!ran) { ran = true; setTimeout(f, 600); } }; addEventListener('introdone', go, { once: true }); setTimeout(go, 8000); };
afterIntro(() => { if (document.readyState === 'complete') setTimeout(idleLoad, 1200); else addEventListener('load', () => setTimeout(idleLoad, 1200), { once: true }); });
new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: '1600px' }).observe(stage);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(loop); } }, { threshold: 0.05 }).observe(stage);
resize();
