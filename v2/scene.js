import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const sec = document.getElementById('build');
const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const loaderEl = document.getElementById('loader');
const labelsEl = document.getElementById('labels');
const steps = [...sec.querySelectorAll('.step')];
const rail = [...document.querySelectorAll('#rail > div')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const finish = .66;
const R = [0, .18, .40, finish];

let target = 0, prog = 0, visible = false;
const readScroll = () => {
  const r = sec.getBoundingClientRect();
  target = clamp(-r.top / (r.height - stage.offsetHeight));
};
addEventListener('scroll', readScroll, { passive: true });
readScroll();

let cur = -1;
function updateCopy(p) {
  const idx = p < R[1] ? 0 : p < R[2] ? 1 : 2;
  if (idx !== cur) { steps.forEach((s, i) => s.classList.toggle('on', i === idx)); cur = idx; }
  rail.forEach((d, i) => { d.style.setProperty('--f', (seg(p, R[i], R[i + 1]) * 100).toFixed(1) + '%'); d.classList.toggle('on', i === idx); });
  stage.style.setProperty('--grid', (1 - seg(p, .18, .4) * .8).toFixed(3));
  stage.style.setProperty('--warm', seg(p, .45, .60).toFixed(3));
}

/* ---------- renderer ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
if (!renderer) {
  sec.classList.add('nogl'); loaderEl.style.opacity = 0;
  const showStep = () => updateCopy(target * finish);
  addEventListener('scroll', showStep, { passive: true }); showStep();
} else start();

function start() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .62;

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 200);
  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x8a7560, 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
  sun.position.set(6, 10, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  scene.add(sun);
  const cool = new THREE.Color(0xfff1dc), warm = new THREE.Color(0xffe1b9);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: .18 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);
  // A soft edge under the deck keeps the base grounded as sunlight changes.
  const pad = document.createElement('canvas');
  pad.width = 512; pad.height = 256;
  const ctx = pad.getContext('2d');
  ctx.filter = 'blur(13px)';
  ctx.fillRect(36, 36, 440, 184);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(10.3, 5.9),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pad), transparent: true, opacity: 0, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(-.88, .008, .93);
  scene.add(contact);

  /* ---------- the plan, drawn as strokes on the ground ---------- */
  const COCOA = 0x563F39, CLAY = 0xC76F4D;
  const plan = new THREE.Group(); scene.add(plan);
  const strokes = [];
  const stroke = (ax, az, bx, bz, w, color, a, b, op = 1) => {
    const g = new THREE.BoxGeometry(1, .012, w); g.translate(.5, 0, 0);
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(ax, .02 + strokes.length * .0004, az);
    mesh.rotation.y = -Math.atan2(bz - az, bx - ax);
    mesh.scale.x = .0001;
    plan.add(mesh);
    strokes.push({ mesh, len: Math.hypot(bx - ax, bz - az), a, b, op });
  };
  const X1 = -3.6, X2 = 3.6, Z1 = -1.27, Z2 = 1.27;
  stroke(X1, Z1, X2, Z1, .14, COCOA, 0, .28);
  stroke(X2, Z1, X2, Z2, .14, COCOA, .24, .38);
  stroke(X2, Z2, X1, Z2, .14, COCOA, .34, .62);
  stroke(X1, Z2, X1, Z1, .14, COCOA, .58, .72);
  stroke(-1.25, Z1, -1.25, Z2, .05, CLAY, .68, .82);
  stroke(1.25, Z1, 1.25, Z2, .05, CLAY, .72, .86);
  [[-2.75, -2.05], [-1.45, -.55], [.15, 1.65], [1.9, 3.1]].forEach(([a, b], i) => stroke(a, Z2 + .1, b, Z2 + .1, .07, CLAY, .62 + i * .04, .74 + i * .04));
  // deck outline
  stroke(X1, -1.3, -5.43, -1.3, .03, COCOA, .76, .84, .45);
  stroke(-5.43, -1.3, -5.43, 3.15, .03, COCOA, .8, .9, .45);
  stroke(-5.43, 3.15, X2, 3.15, .03, COCOA, .84, .97, .45);
  stroke(X2, 3.15, X2, Z2, .03, COCOA, .92, 1, .45);
  // dimension lines + ticks
  stroke(X1, -2.1, X2, -2.1, .025, COCOA, .45, .75);
  stroke(X1, -2.28, X1, -1.92, .025, COCOA, .45, .5);
  stroke(X2, -2.28, X2, -1.92, .025, COCOA, .72, .77);
  stroke(4.4, Z1, 4.4, Z2, .025, COCOA, .55, .75);
  stroke(4.22, Z1, 4.58, Z1, .025, COCOA, .55, .6);
  stroke(4.22, Z2, 4.58, Z2, .025, COCOA, .72, .77);

  // Short extension lines and the deck boards follow the perimeter.
  for (const x of [X1, X2]) stroke(x, Z1 - .16, x, -2.35, .014, COCOA, .36, .51, .55);
  for (const z of [Z1, Z2]) stroke(X2 + .16, z, 4.65, z, .014, COCOA, .44, .6, .55);
  for (let i = 1; i < 8; i++) {
    const z = Z2 + i * .235;
    stroke(-5.43, z, X2, z, .012, COCOA, .76 + .015*i, 1, .26);
  }

  /* ---------- labels ---------- */
  const mkLabel = (html) => { const d = document.createElement('div'); d.className = 'lbl'; d.innerHTML = html; labelsEl.appendChild(d); return d; };
  const L = [
    { el: mkLabel('7.2 m'), pos: new THREE.Vector3(0, 0, -2.5), op: p => seg(p, .08, .12) * (1 - seg(p, .19, .25)) },
    { el: mkLabel('2.5 m'), pos: new THREE.Vector3(4.95, 0, 0), op: p => seg(p, .09, .13) * (1 - seg(p, .19, .25)) },
    { el: mkLabel('18 m² inside'), pos: new THREE.Vector3(0, 0, 0), op: p => seg(p, .12, .15) * (1 - seg(p, .18, .22)) },
    { el: mkLabel('deck'), pos: new THREE.Vector3(-1, 0, 2.2), op: p => seg(p, .14, .16) * (1 - seg(p, .18, .22)) },
  ];
  const v3 = new THREE.Vector3();

  /* ---------- clipping planes and the house ---------- */
  const planeY = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);          // keep y < h
  const wipeReal = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -20);      // real:  x < s
  const wipeWhite = new THREE.Plane(new THREE.Vector3(1, 0, 0), 20);       // white: x > s
  let house, needsRender = true;

  const loader = new GLTFLoader();
  const fail = () => { loaderEl.textContent = 'The 3D house could not load.'; sec.classList.add('nogl'); };
  import('../assets/house-model.js').then(({ default: b64 }) => {
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    loader.parse(buf.buffer, '', gltf => {
    const root = gltf.scene;
    // One continuous model, with the two finishes meeting at the wipe plane.
    {
      const group = new THREE.Group();
      const cache = new Map();
      const real = root;
      real.traverse(o => {
        if (!o.isMesh) return;
        const conv = m => {
          if (!cache.has(m)) {
            const c = m.clone();
            c.clippingPlanes = [planeY, wipeReal]; c.clipShadows = true;
            if (m.name !== 'glass') c.side = THREE.DoubleSide;
            if (m.name === 'cedar' || m.name === 'cedar_deck') c.color = new THREE.Color(m.name === 'cedar' ? 0xcdb6a0 : 0xc9b39c);
            cache.set(m, c);
          }
          return cache.get(m);
        };
        o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
        const glass = (Array.isArray(o.material) ? o.material[0] : o.material).name === 'glass';
        o.castShadow = !glass; o.receiveShadow = true;
      });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe7dacc, roughness: .9, metalness: 0, side: THREE.DoubleSide, clippingPlanes: [planeY, wipeWhite], clipShadows: true });
      const white = real.clone(true);
      white.traverse(o => {
        if (!o.isMesh) return;
        const n = (Array.isArray(o.material) ? o.material[0] : o.material).name;
        if (n === 'glass' || n === 'fire_glow') { o.visible = false; return; }
        o.material = whiteMat; o.castShadow = true; o.receiveShadow = true;
      });
      group.add(real, white);
      scene.add(group);
      house = group; needsRender = true;
    }
    loaderEl.style.opacity = 0;
    }, fail);
  }).catch(fail);

  /* ---------- camera path ---------- */
  const K = [
    [0,    [-0.6, 19, 5.4],   [-0.6, 0, 0.9]],
    [0.15, [-0.6, 17, 5.8],   [-0.6, 0, 0.9]],
    [0.30, [5.4, 9.5, 15.0],  [-0.6, 1.0, 0.6]],
    [0.42, [8.4, 5.6, 14.0],  [-0.6, 1.4, 0.6]],
    [0.61, [6.9, 4.9, 14.6],  [-0.8, 1.5, 0.8]]
  ].map(([p, a, b]) => [p, new THREE.Vector3(...a), new THREE.Vector3(...b)]);
  const cPos = new THREE.Vector3(), cTgt = new THREE.Vector3(), off = new THREE.Vector3();
  let fit = 1, W = 1, H = 1;
  function camAt(p) {
    let k = 0; while (k < K.length - 2 && p > K[k + 1][0]) k++;
    const [p0, a0, t0] = K[k], [p1, a1, t1] = K[k + 1];
    const t = .5 - .5 * Math.cos(Math.PI * seg(p, p0, p1));
    cTgt.lerpVectors(t0, t1, t);
    cPos.lerpVectors(a0, a1, t);
    off.subVectors(cPos, cTgt).multiplyScalar(fit);
    camera.position.copy(cTgt).add(off);
    camera.lookAt(cTgt);
  }

  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const wide = W > 760;
    const eff = wide ? camera.aspect * .72 : camera.aspect;
    fit = wide ? Math.max(1, Math.pow(1.5 / eff, .85)) : Math.max(1, Math.pow(1.55 / eff, .88));
    if (wide) camera.setViewOffset(W, H, -W * .13, 0, W, H);
    else camera.setViewOffset(W, H, 0, H * .07, W, H);
    camera.updateProjectionMatrix();
    readScroll(); needsRender = true;
  }
  const ro = new ResizeObserver(resize); ro.observe(stage); resize();

  const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting; needsRender = true; }, { rootMargin: '100px' });
  vis.observe(stage);

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || (!needsRender && target === prog)) return;
    needsRender = false;
    const d = target - prog;
    prog = reduce || Math.abs(d) < .0002 ? target : prog + d * .09;
    const p = prog * finish;
    updateCopy(p);


    // 1 · plan draws itself
    const pt = .49 + .51 * seg(p, 0, .15);
    const planFade = 1 - seg(p, .2, .34);
    strokes.forEach(s => {
      s.mesh.scale.x = Math.max(.0001, s.len * ease(seg(pt, s.a, s.b)));
      s.mesh.material.opacity = s.op * planFade;
    });
    plan.visible = planFade > .001;

    // 2 · walls rise   3 · materials wipe on
    planeY.constant = 4.7 * ease(seg(p, .17, .38));
    const s = p > .585 ? 40 : -6.2 + 11.4 * ease(seg(p, .40, .57));
    const built = planeY.constant > .02;
    if (house) {
      house.visible = built;
      house.children[0].visible = s > -6;
      house.children[1].visible = s < 5;
    }
    contact.material.opacity = house ? .25 * seg(p, .17, .27) : 0;
    wipeReal.constant = s; wipeWhite.constant = -s;

    renderer.toneMappingExposure = .85 + .2 * seg(p, .38, .56);
    sun.color.copy(cool).lerp(warm, seg(p, .48, .60));
    sun.intensity = 2.4 + seg(p, .48, .60) * .4;

    camAt(p);
    renderer.render(scene, camera);

    // labels
    const place = (el, pos, o) => {
      if (o <= .01) { el.style.opacity = 0; return; }
      v3.copy(pos).project(camera);
      el.style.transform = `translate(${((v3.x * .5 + .5) * W).toFixed(1)}px,${((-v3.y * .5 + .5) * H).toFixed(1)}px) translate(-50%,-50%)`;
      el.style.opacity = o.toFixed(2);
    };
    L.forEach(l => place(l.el, l.pos, l.op(p)));
  }
  frame();
}
