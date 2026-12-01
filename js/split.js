/* Auto Split — interactive demo on a real Meshy-generated warrior.
   The GLB holds 9 pre-split parts (assets/models/warrior-split.glb). Here we simulate
   the split run, then let people explode, inspect, hide, and lay parts out on a plate. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = s => document.querySelector(s);
const stage = $('#splitStage'), canvas = $('#splitCanvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ui = {
  status: $('#splitStatus'), statusText: $('#splitStatusText'), loader: $('#splitLoader'), model: $('#splitModel'),
  go: $('#splitGo'), prompt: $('#splitPrompt'), parts: $('#parts'), list: $('#partsList'), count: $('#partsCount'),
  all: $('#partsAll'), empty: $('#splitEmpty'), exp: $('#splitExport'), toast: $('#splitToast'),
  explode: $('#explode'), views: [...document.querySelectorAll('#splitView button')], modes: [...document.querySelectorAll('.split__mode button')],
};
const setStatus = (t, idle = true) => { ui.statusText.textContent = t; ui.status.classList.toggle('is-idle', idle); };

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
key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5;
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
  const fitW = plateView ? 4.0 : 3.0, fitH = plateView ? 3.0 : 2.6;
  camDist = Math.max(fitH / (2 * Math.tan(v)), fitW / (2 * Math.tan(hz))) + 0.5;
}
let camDist = 7, rootScale = 1, phiEase = 0;
new ResizeObserver(resize).observe(stage);

/* ---------- load ---------- */
let loadStarted = false;
function load() {
  if (loadStarted) return; loadStarted = true;
  setStatus('Loading model…');
  new GLTFLoader().load('assets/models/warrior-split.glb', gltf => {
    const root = gltf.scene;
    // normalize: height 2.0, base on the plate, centered
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
    const s = 2.0 / size.y; root.scale.setScalar(s); rootScale = s;
    root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c2 = b2.getCenter(new THREE.Vector3());
    root.position.set(-c2.x, -b2.min.y, -c2.z);
    model.add(root); model.updateMatrixWorld(true);
    const mc = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3());

    root.traverse(o => {
      if (!o.isMesh) return;
      const ex = o.userData || {};
      o.material = new THREE.MeshStandardMaterial({ color: RAW.clone(), roughness: .78, metalness: 0, side: THREE.DoubleSide, transparent: true });
      o.castShadow = true; o.receiveShadow = true;
      o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();   // exact bounds for culling + picking
      const pb = new THREE.Box3().setFromObject(o);
      const center = pb.getCenter(new THREE.Vector3()), psize = pb.getSize(new THREE.Vector3());
      const d = center.clone().sub(mc);
      const dir = o.name === 'base' ? new THREE.Vector3(0, -0.25, 0) : new THREE.Vector3(d.x * 1.7, d.y * 0.95 + 0.12, d.z * 1.7);
      parts.push({
        key: o.name, zh: ex.zh, en: ex.en, color: new THREE.Color(ex.color || '#cccccc'), tris: ex.tris || 0,
        mesh: o, center, size: psize, minY: pb.min.y, dir, offset: new THREE.Vector3(), target: new THREE.Vector3(),
        visible: true, colorT: 0, ghost: 0,
      });
    });
    computePlateLayout();
    ui.loader.hidden = true;
    ui.model.textContent = `Warrior · ${(parts.reduce((a, p) => a + p.tris, 0) / 1000).toFixed(0)}k tris · 1 part`;
    ui.go.disabled = false; setStatus('Ready to split');
    setToolsEnabled(false);
  }, e => { if (e.total) ui.loader.firstElementChild.style.width = (e.loaded / e.total * 100).toFixed(0) + '%'; },
  () => setStatus('Model failed to load'));
}

/* plate layout: shelf-pack parts by footprint, each standing on the plate */
function computePlateLayout() {
  const gap = 0.14, maxW = 3.4;
  const items = [...parts].sort((a, b) => b.size.x * b.size.z - a.size.x * a.size.z);
  let x = 0, z = 0, rowD = 0; const placed = [];
  for (const p of items) {
    if (x + p.size.x > maxW && x > 0) { x = 0; z += rowD + gap; rowD = 0; }
    placed.push({ p, cx: x + p.size.x / 2, cz: z + p.size.z / 2 });
    x += p.size.x + gap; rowD = Math.max(rowD, p.size.z);
  }
  const totW = Math.max(...placed.map(o => o.cx + o.p.size.x / 2)), totD = z + rowD;
  for (const o of placed) {
    o.p.plate = new THREE.Vector3(o.cx - totW / 2 - o.p.center.x, -o.p.minY + 0.001, o.cz - totD / 2 - o.p.center.z);
  }
}

/* ---------- split run ---------- */
const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
const tween = (dur, fn) => new Promise(res => {
  if (reduce) { fn(1); return res(); }
  const t0 = performance.now();
  const f = now => { const p = Math.min(1, (now - t0) / dur); fn(p); p < 1 ? requestAnimationFrame(f) : res(); };
  requestAnimationFrame(f);
});

async function runSplit() {
  if (busy || !parts.length) return;
  busy = true; ui.go.disabled = true;
  // reset
  select(null); setView('assembled', false); split = false;
  parts.forEach(p => { p.colorT = 0; p.visible = true; p.mesh.visible = true; });
  ui.list.innerHTML = ''; ui.parts.hidden = true; ui.exp.hidden = true; ui.empty.hidden = false;
  setToolsEnabled(false);

  const semantic = ui.modes[0].getAttribute('aria-selected') === 'true';
  setStatus(semantic ? 'Reading split plan…' : 'Analyzing structure…', false);
  await sleep(700);
  setStatus('Segmenting parts…', false);

  // scan sweeps bottom → top; each part lights up as the ring passes its center
  const order = [...parts].sort((a, b) => a.center.y - b.center.y);
  let next = 0; ui.empty.hidden = true; ui.parts.hidden = false;
  scanMat.opacity = 0.9; scanDisc.material.opacity = 0.12;
  await tween(2200, p => {
    const y = -0.02 + p * 2.1; scan.position.y = scanDisc.position.y = y;
    while (next < order.length && order[next].center.y <= y) { order[next].colorT = 0.0001; addRow(order[next]); next++; }
  });
  while (next < order.length) { order[next].colorT = 0.0001; addRow(order[next++]); }
  scanMat.opacity = 0; scanDisc.material.opacity = 0;

  split = true; busy = false;
  ui.go.disabled = false; ui.go.lastChild.textContent = ' 重新拆件';
  ui.model.textContent = `Warrior · ${parts.length} parts`;
  ui.exp.hidden = false; setToolsEnabled(true);
  setStatus(`Split complete · ${parts.length} parts`);
  await sleep(350);
  ui.explode.value = 55; setExplode(0.55);
}

function addRow(p) {
  const li = document.createElement('li');
  li.dataset.key = p.key; li.dataset.i18nSkip = '';   // names are localized here, not by i18n.js
  li.innerHTML = `<button type="button" class="parts__pick"><i style="--c:#${p.color.getHexString()}"></i><span><b class="pn-main"></b><em class="pn-sub"></em></span><small>${(p.tris / 1000).toFixed(1)}k</small></button>
    <button type="button" class="parts__eye" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button>`;
  li.querySelector('.parts__pick').addEventListener('click', () => select(selected === p ? null : p));
  li.querySelector('.parts__eye').addEventListener('click', e => {
    p.visible = !p.visible; p.mesh.visible = p.visible;
    e.currentTarget.setAttribute('aria-pressed', p.visible); li.classList.toggle('is-hidden', !p.visible);
    if (!p.visible && selected === p) select(null);
  });
  li.addEventListener('mouseenter', () => { if (split) hovered = p; });
  li.addEventListener('mouseleave', () => { if (hovered === p) hovered = null; });
  ui.list.append(li); localizeRow(li, p);
  ui.count.textContent = `${ui.list.children.length} 个部件`;
}

const isEn = () => document.documentElement.lang === 'en';
const pname = p => (isEn() ? p.en : p.zh);
function localizeRow(li, p) {
  li.querySelector('.pn-main').textContent = isEn() ? p.en : p.zh;
  li.querySelector('.pn-sub').textContent = isEn() ? '' : p.en;   // English mode: no Chinese subtitle
  li.querySelector('.parts__eye').setAttribute('aria-label', (isEn() ? 'Show / hide ' : '显示 / 隐藏 ') + pname(p));
}
document.addEventListener('langchange', () => {
  [...ui.list.children].forEach(li => { const p = parts.find(x => x.key === li.dataset.key); if (p) localizeRow(li, p); });
  if (selected) select(selected);
});

function select(p) {
  selected = p;
  [...ui.list.children].forEach(li => li.classList.toggle('is-sel', !!p && li.dataset.key === p.key));
  if (p) setStatus(`${pname(p)} · ${(p.tris / 1000).toFixed(1)}k tris · ${fmtSize(p.size)}`);
  else if (split) setStatus(`Split complete · ${parts.length} parts`);
}
const fmtSize = s => `${Math.round(s.x * 60)}×${Math.round(s.z * 60)}×${Math.round(s.y * 60)} mm`; // model = 120mm tall

ui.all.addEventListener('click', () => {
  parts.forEach(p => { p.visible = true; p.mesh.visible = true; });
  ui.list.querySelectorAll('li').forEach(li => { li.classList.remove('is-hidden'); li.querySelector('.parts__eye').setAttribute('aria-pressed', 'true'); });
  select(null);
});

/* ---------- views ---------- */
function setToolsEnabled(on) {
  ui.views.forEach(b => b.disabled = !on); ui.explode.disabled = !on;
  stage.classList.toggle('is-split', on);
}
function setView(v, updateUi = true) {
  if (v !== view) phiEase = 1.2;
  view = v;
  ui.views.forEach(b => b.setAttribute('aria-selected', b.dataset.view === v));
  if (v === 'assembled') { explodeAmt = 0; if (updateUi) ui.explode.value = 0; }
  if (v === 'exploded' && explodeAmt < 0.05) { explodeAmt = 0.55; ui.explode.value = 55; }
  fitCamera();
}
function setExplode(a) {
  explodeAmt = a;
  setView(a > 0.01 ? 'exploded' : 'assembled', false);
}
ui.views.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
ui.explode.addEventListener('input', () => setExplode(ui.explode.value / 100));
ui.modes.forEach(b => b.addEventListener('click', () => {
  ui.modes.forEach(x => x.setAttribute('aria-selected', x === b));
  const auto = b.dataset.mode === 'auto';
  ui.prompt.disabled = auto; ui.prompt.classList.toggle('is-off', auto);
}));
ui.go.addEventListener('click', runSplit);
document.querySelectorAll('[data-export]').forEach(b => b.addEventListener('click', () => {
  const n = parts.filter(p => p.visible).length;
  ui.toast.textContent = b.dataset.export === '3mf'
    ? `已生成 warrior_split.3mf · ${n} 个部件 · 含分件信息（演示）`
    : `已生成 ${n} 个 STL 文件，可逐件打印（演示）`;
  ui.toast.classList.remove('is-on'); void ui.toast.offsetWidth; ui.toast.classList.add('is-on');
}));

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
  if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) select(pick(e));
  down = null;
});
canvas.addEventListener('pointermove', e => {
  if (!split || e.buttons) return;
  hovered = pick(e); canvas.style.cursor = hovered ? 'pointer' : 'grab';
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
    if (view === 'plate') p.target.copy(p.plate);
    else p.target.copy(p.dir).multiplyScalar(explodeAmt * 0.95);
    p.offset.lerp(p.target, k);
    p.mesh.position.copy(p.offset).divideScalar(rootScale);   // parts live under one uniformly scaled root

    // color: raw white → part color once split
    if (p.colorT > 0) p.colorT = Math.min(1, p.colorT + dt * 2.2);
    tmpC.copy(RAW).lerp(p.color, p.colorT);
    // ghost others while one part is selected
    const g = selected && selected !== p ? 1 : 0;
    p.ghost += (g - p.ghost) * k;
    p.mesh.material.color.copy(tmpC);
    p.mesh.material.opacity = 1 - p.ghost * 0.82;
    p.mesh.material.depthWrite = p.ghost < 0.5;
    const glow = (selected === p ? 0.22 : 0) + (hovered === p ? 0.12 : 0);
    p.mesh.material.emissive.copy(p.color).multiplyScalar(glow);
  }

  // camera distance + target ease toward the current view
  const tgtY = view === 'plate' ? 0.35 : view === 'exploded' ? 1.0 : 0.95;
  controls.target.y += (tgtY - controls.target.y) * k;
  const off = camera.position.clone().sub(controls.target);
  const len = off.length(); off.setLength(len + (camDist - len) * k);
  if (phiEase > 0) {        // ease the viewing angle for ~1.2s after a view change, then leave it to the user
    phiEase -= dt;
    const sph = new THREE.Spherical().setFromVector3(off); sph.phi += ((view === 'plate' ? 0.62 : 1.3) - sph.phi) * k; off.setFromSpherical(sph);
  }
  camera.position.copy(controls.target).add(off);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: '800px' }).observe(stage);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); requestAnimationFrame(loop); } }, { threshold: 0.05 }).observe(stage);
resize();
