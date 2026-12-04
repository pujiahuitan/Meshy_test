/* Core features · Auto Split tile — a small live 3D loop instead of 12 still frames:
   Meshy's Auto Split horse (from meshy.ai/3d-tools/3d-model-splitter) turns slowly, comes apart (each part in its segment colour), holds,
   and goes back together. Renders only while the tile is on screen. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const host = document.querySelector('.ft-split3d');
if (host) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas'); host.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 50);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a28, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xeaf7c8, .5); rim.position.set(-4, 2, -3); scene.add(rim);
  const pivot = new THREE.Group(); scene.add(pivot);

  const size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const fit = Math.max(2.5 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)), 2.0 / (2 * Math.tan(Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect))));
    camera.position.set(0, 1.25, fit + .6); camera.lookAt(0, 1.05, 0); camera.updateProjectionMatrix();
  };
  new ResizeObserver(size).observe(host);

  let parts = [], on = false, t0 = 0;
  new GLTFLoader().load('assets/models/horse-split.glb', gltf => {
    const root = gltf.scene;
    const b = new THREE.Box3().setFromObject(root), s = 2 / b.getSize(new THREE.Vector3()).y;
    root.scale.setScalar(s); root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c2 = b2.getCenter(new THREE.Vector3());
    root.position.set(-c2.x, -b2.min.y, -c2.z); pivot.add(root); pivot.updateMatrixWorld(true);
    let torso = null;
    root.traverse(o => { if (o.isMesh && o.name === 'mesh_9') torso = o; });   // the horse's body
    const centre = torso ? new THREE.Box3().setFromObject(torso).getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 1, 0);
    root.traverse(o => {
      if (!o.isMesh) return;
      if (!o.geometry.hasAttribute('normal')) o.geometry.computeVertexNormals();   // the Meshy file ships without normals
      const col = o.material && o.material.color ? o.material.color.clone() : new THREE.Color('#cccccc');   // Meshy's own segment colours
      o.material = new THREE.MeshStandardMaterial({ color: col, roughness: .7, metalness: 0 });
      const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      const d = c.sub(centre);
      const dir = o.name === 'mesh_0' ? new THREE.Vector3(0, -.12, 0) : new THREE.Vector3(d.x * .55, d.y * .45 + .18, d.z * .55);
      parts.push({ mesh: o, home: o.position.clone(), dir, k: o.parent.getWorldScale(new THREE.Vector3()).x });
    });
    size(); if (on) requestAnimationFrame(loop);
  });

  // 0–1.4s together · 1.4–3s apart · 3–5s hold · 5–6.6s back · 6.6–8s hold
  const CYCLE = 8000, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const amount = ms => {
    const t = ms % CYCLE;
    if (t < 1400) return 0; if (t < 3000) return ease((t - 1400) / 1600);
    if (t < 5000) return 1; if (t < 6600) return 1 - ease((t - 5000) / 1600); return 0;
  };
  function loop(now) {
    if (!on || !parts.length) return;
    const a = reduce ? .8 : amount(now - t0);
    for (const p of parts) p.mesh.position.copy(p.dir).multiplyScalar(a / p.k).add(p.home);
    pivot.rotation.y = reduce ? .6 : (now - t0) / 1000 * .35;
    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => {
    const was = on; on = e.isIntersecting;
    if (on && !was) { if (!t0) t0 = performance.now(); requestAnimationFrame(loop); }
  }, { threshold: .1 }).observe(host);
}
