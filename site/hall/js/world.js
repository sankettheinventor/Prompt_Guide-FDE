// The Hall of Manuscripts: a curved night corridor of lamp-lit stone tablets.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { wallTexture, tabletAtlas, radial, flame, petal, gateTexture, rng, CELL_W, CELL_H, COLS } from "./paint.js";

// ---- geometry (metres; ring centre at the origin) ----
const R = 18, RIN = 12.2, H = 6.2, MID = 15.1;
const PW = 1.25, PH = PW * CELL_H / CELL_W, PY = 2.05;
const GATE_TH = -0.18;
const FIRST = -0.75, SPACING = (Math.PI * 2 * 0.9) / 31;
const NIGHT = new THREE.Color("#07142c");
const FOG_DENSITY = 0.062;

const easeQuart = (t) => 1 - Math.pow(1 - t, 4);
const easeQuad = (t) => 1 - Math.pow(1 - t, 2);
const easeCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const wrapNear = (a, ref) => a + Math.round((ref - a) / (Math.PI * 2)) * Math.PI * 2;

const FOG_GLSL = `
  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
  col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));`;

export function createWorld(canvas, data, opts = {}) {
  const reduced = !!opts.reducedMotion;
  const phone = matchMedia("(max-width: 819px), (orientation: portrait) and (max-width: 1100px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.background = NIGHT;
  scene.fog = new THREE.FogExp2(NIGHT, FOG_DENSITY);
  const camera = new THREE.PerspectiveCamera(54, 1, 0.05, 120);
  const clock = new THREE.Clock();
  const shared = { uTime: { value: 0 }, uFogColor: { value: NIGHT.clone() }, uFogDensity: { value: FOG_DENSITY } };
  const VERT_DEPTH = `
    varying vec2 vUv; varying float vDepth;
    void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;

  // ---- walls: stone with carved verses that catch a slow travelling glint ----
  const wallCanvas = wallTexture(data.verses);
  const wallTex = new THREE.CanvasTexture(wallCanvas);
  wallTex.colorSpace = THREE.SRGBColorSpace;
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const wallMat = (repeat, side) => new THREE.ShaderMaterial({
    side, uniforms: { ...shared, uMap: { value: wallTex }, uRepeat: { value: repeat }, uFlip: { value: side === THREE.BackSide ? 1 : 0 } },
    vertexShader: VERT_DEPTH,
    fragmentShader: `
      uniform sampler2D uMap; uniform float uRepeat, uFlip, uTime, uFogDensity; uniform vec3 uFogColor;
      varying vec2 vUv; varying float vDepth;
      void main() {
        vec2 uv = vec2(mix(vUv.x, 1.0 - vUv.x, uFlip) * uRepeat, vUv.y * 0.92 + 0.04);
        vec4 t = texture2D(uMap, uv);
        float band = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
        vec3 col = t.rgb * (0.38 + 0.5 * band);
        float glint = pow(0.5 + 0.5 * sin(vUv.x * 60.0 - uTime * 0.22 + vUv.y * 2.5), 10.0);
        col += t.a * vec3(0.85, 0.62, 0.28) * (0.07 + 0.30 * glint) * band;
        ${FOG_GLSL}
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 200, 1, true), wallMat(10, THREE.BackSide));
  outer.position.y = H / 2; scene.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(RIN, RIN, H, 160, 1, true), wallMat(7, THREE.FrontSide));
  inner.position.y = H / 2; scene.add(inner);

  // ---- wet stone floor and dark ceiling ----
  const floor = new THREE.Mesh(new THREE.RingGeometry(RIN - 0.2, R + 0.2, 200, 1), new THREE.ShaderMaterial({
    uniforms: { ...shared },
    vertexShader: VERT_DEPTH,
    fragmentShader: `
      uniform float uTime, uFogDensity; uniform vec3 uFogColor; varying vec2 vUv; varying float vDepth;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 w = (vUv - 0.5) * ${(2 * (R + 0.2)).toFixed(2)};
        float n = vn(w * 3.0) * 0.6 + vn(w * 11.0) * 0.4;
        float slabs = smoothstep(0.0, 0.04, abs(fract(length(w) * 0.9) - 0.5)) * smoothstep(0.0, 0.03, abs(fract(atan(w.y, w.x) * 28.0) - 0.5));
        vec3 col = vec3(0.016, 0.028, 0.058) * (0.75 + 0.5 * n) * (0.7 + 0.3 * slabs);
        ${FOG_GLSL}
        gl_FragColor = vec4(col, 1.0);
      }`
  }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const ceiling = new THREE.Mesh(new THREE.RingGeometry(RIN, R, 120, 1), new THREE.MeshBasicMaterial({ color: "#03070f", side: THREE.BackSide }));
  ceiling.rotation.x = -Math.PI / 2; ceiling.position.y = H; scene.add(ceiling);

  // ---- tablets ----
  const atlas = tabletAtlas(data.prompts, data.areas);
  const colorTex = new THREE.CanvasTexture(atlas.color); colorTex.colorSpace = THREE.SRGBColorSpace;
  const maskTex = new THREE.CanvasTexture(atlas.mask);
  [colorTex, maskTex].forEach((t) => { t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; });
  const atlasW = CELL_W * COLS, atlasH = CELL_H * atlas.rows;
  const tabletFrag = `
    uniform sampler2D uColor, uMask; uniform vec4 uCell; uniform float uGlow, uAmp, uTime, uFogDensity; uniform vec2 uTouch; uniform vec3 uFogColor;
    varying vec2 vUv; varying float vDepth;
    void main() {
      vec2 auv = vec2(uCell.x + vUv.x * uCell.z, 1.0 - (uCell.y + (1.0 - vUv.y) * uCell.w));
      vec3 base = texture2D(uColor, auv).rgb;
      vec2 m = texture2D(uMask, auv).rg;
      float lamp = mix(0.30, 1.25, smoothstep(0.05, 1.0, vUv.y));
      vec3 warm = vec3(1.0, 0.74, 0.46);
      vec3 col = base * (warm * lamp + vec3(0.05, 0.08, 0.14));
      col += m.r * warm * 0.035 * lamp;
      col = mix(col, vec3(0.62, 0.42, 0.16) * lamp, m.g * 0.85);
      vec2 a = vec2(1.0, ${(PH / PW).toFixed(3)});
      float d = distance(vUv * a, uTouch * a);
      float front = uGlow * 2.2;
      float lit = (1.0 - smoothstep(front - 0.3, front, d)) * uAmp;
      float flick = 0.82 + 0.18 * sin(uTime * 2.6 + vUv.x * 11.0 + vUv.y * 17.0);
      col += m.r * vec3(0.16, 0.95, 0.86) * lit * 1.15 * flick;
      col += m.g * vec3(1.0, 0.72, 0.3) * lit * 1.1;
      float rim = (1.0 - smoothstep(0.0, 0.09, abs(d - front))) * (1.0 - step(0.999, uGlow)) * uAmp;
      col += (m.r + m.g) * rim * vec3(0.5, 1.0, 0.95) * 1.2;
      ${FOG_GLSL}
      gl_FragColor = vec4(col, 1.0);
    }`;
  const haloTex = new THREE.CanvasTexture((() => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 512;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 150, 0, 128, 150, 124);
    g.addColorStop(0, "rgba(255,190,110,0.95)"); g.addColorStop(0.3, "rgba(255,160,80,0.5)");
    g.addColorStop(0.7, "rgba(255,130,60,0.14)"); g.addColorStop(1, "rgba(255,120,50,0)");
    x.save(); x.scale(1, 1.55); x.fillStyle = g; x.fillRect(0, 0, 256, 512); x.restore();
    const v = x.createLinearGradient(0, 0, 0, 512);
    v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(0.45, "rgba(0,0,0,1)"); v.addColorStop(0.8, "rgba(0,0,0,0.25)"); v.addColorStop(1, "rgba(0,0,0,0)");
    x.globalCompositeOperation = "destination-in"; x.fillStyle = v; x.fillRect(0, 0, 256, 512);
    return c;
  })());
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const haloMat = new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 });
  const flameTex = new THREE.CanvasTexture(flame()); flameTex.colorSpace = THREE.SRGBColorSpace;
  const glowTex = new THREE.CanvasTexture(radial(128, [[0, "rgba(255,200,120,1)"], [0.25, "rgba(255,150,60,0.45)"], [1, "rgba(255,120,40,0)"]]));
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const reflMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...shared },
    vertexShader: VERT_DEPTH,
    fragmentShader: `
      uniform float uTime, uFogDensity; uniform vec3 uFogColor; varying vec2 vUv; varying float vDepth;
      void main() {
        float along = 1.0 - vUv.y, across = abs(vUv.x - 0.5) * 2.0;
        float streak = exp(-across * across * 5.0) * pow(1.0 - along, 1.6) * smoothstep(0.0, 0.06, along);
        float shimmer = 0.8 + 0.2 * sin(along * 16.0 - uTime * 1.3 + sin(vUv.x * 9.0 + uTime * 0.7) * 1.5);
        float a = streak * shimmer * 0.42;
        float fogF = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
        gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * a * (1.0 - fogF), 1.0);
      }`
  });

  const frames = [];
  const bent = (w, h, rr, sign, cols = 24) => {
    const g = new THREE.PlaneGeometry(w, h, cols, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, sign * (rr - Math.sqrt(Math.max(rr * rr - x * x, 0)))); }
    p.needsUpdate = true; return g;
  };
  const tabletGeo = new THREE.PlaneGeometry(PW, PH);
  const backGeo = new THREE.BoxGeometry(PW + 0.1, PH + 0.1, 0.08);
  const backMat = new THREE.MeshBasicMaterial({ color: "#0d1116", fog: true });
  const bracketMat = new THREE.MeshBasicMaterial({ color: "#2b2015", fog: true });
  data.prompts.forEach((p, i) => {
    const th = FIRST - i * SPACING, onOuter = i % 2 === 0;
    const rr = onOuter ? R - 0.03 : RIN + 0.03;
    const g = new THREE.Group();
    g.position.set(rr * Math.cos(th), 0, rr * Math.sin(th));
    if (onOuter) g.lookAt(0, 0, 0); else g.lookAt(g.position.x * 2, 0, g.position.z * 2);
    const halo = new THREE.Mesh(bent(PW * 2.6, PH * 2.0, rr, onOuter ? 1 : -1), haloMat);
    halo.position.set(0, PY + PH * 0.32, 0.01); g.add(halo);
    const back = new THREE.Mesh(backGeo, backMat); back.position.set(0, PY, 0.05); g.add(back);
    const col = i % COLS, row = Math.floor(i / COLS);
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...shared, uColor: { value: colorTex }, uMask: { value: maskTex },
        uCell: { value: new THREE.Vector4(col * CELL_W / atlasW, row * CELL_H / atlasH, CELL_W / atlasW, CELL_H / atlasH) },
        uGlow: { value: 0 }, uAmp: { value: 0 }, uTouch: { value: new THREE.Vector2(0.5, 0.5) } },
      vertexShader: VERT_DEPTH, fragmentShader: tabletFrag
    });
    const tablet = new THREE.Mesh(tabletGeo, mat); tablet.position.set(0, PY, 0.095); tablet.userData.index = i; g.add(tablet);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.22), bracketMat);
    bracket.position.set(0, PY + PH / 2 + 0.16, 0.16); g.add(bracket);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    fl.scale.set(0.12, 0.24, 1); fl.position.set(0, PY + PH / 2 + 0.3, 0.2); g.add(fl);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 }));
    gl.scale.set(0.9, 0.9, 1); gl.position.copy(fl.position); g.add(gl);
    scene.add(g);
    // reflection on the wet floor, from the wall foot towards the corridor centre
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.8), reflMat);
    const rIn = onOuter ? rr - 1.5 : rr + 1.5;
    refl.position.set(rIn * Math.cos(th), 0.012, rIn * Math.sin(th));
    refl.rotation.order = "YXZ"; refl.rotation.y = -th + (onOuter ? -Math.PI / 2 : Math.PI / 2); refl.rotation.x = -Math.PI / 2;
    scene.add(refl);
    frames.push({ th, onOuter, group: g, tablet, mat, flame: fl, glow: gl, seed: Math.random() * 10, glowT: 0, target: 0 });
  });

  // ---- the gateway ----
  const gate = new THREE.Group();
  const gt = new THREE.CanvasTexture(gateTexture()); gt.colorSpace = THREE.SRGBColorSpace;
  const gateMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 6.25), new THREE.MeshBasicMaterial({ map: gt, transparent: true, side: THREE.DoubleSide, fog: true, color: new THREE.Color(1.6, 1.4, 1.1) }));
  gateMesh.position.y = 3.12; gate.add(gateMesh);
  const portalMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { ...shared, uPower: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uPower; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - vec2(0.5, 0.42)) * vec2(1.0, 1.35);
        float r = length(p), a = atan(p.y, p.x);
        float swirl = 0.5 + 0.5 * sin(a * 5.0 + r * 18.0 - uTime * 0.9);
        float rings = 0.5 + 0.5 * sin(r * 40.0 - uTime * 1.4);
        float core = exp(-r * 4.2);
        vec3 gold = vec3(1.0, 0.72, 0.32), white = vec3(1.0, 0.95, 0.82), teal = vec3(0.3, 0.95, 0.85);
        vec3 col = mix(gold, white, core * 0.55) * (core * 0.95 + swirl * 0.38 * exp(-r * 2.4) + rings * 0.12 * exp(-r * 3.0));
        col += teal * 0.08 * swirl * exp(-r * 1.5);
        float edge = 1.0 - smoothstep(0.42, 0.62, r);
        gl_FragColor = vec4(col * edge * uPower, 1.0);
      }`
  });
  const portal = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.9), portalMat);
  portal.position.set(0, 2.45, -0.05); gate.add(portal);
  gate.position.set(MID * Math.cos(GATE_TH), 0, MID * Math.sin(GATE_TH));
  gate.lookAt(gate.position.x + Math.sin(GATE_TH), 0, gate.position.z - Math.cos(GATE_TH));
  scene.add(gate);

  // ---- embers and dust ----
  const rand = rng(99);
  const makePoints = (n, colour, size, speed, yMax) => {
    const pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2, r = RIN + 0.4 + rand() * (R - RIN - 0.8);
      pos[i * 3] = r * Math.cos(a); pos[i * 3 + 1] = rand() * yMax; pos[i * 3 + 2] = r * Math.sin(a); seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { ...shared, uColor: { value: new THREE.Color(colour) }, uSize: { value: size * renderer.getPixelRatio() }, uSpeed: { value: speed }, uYMax: { value: yMax } },
      vertexShader: `
        attribute float seed; uniform float uTime, uSize, uSpeed, uYMax; varying float vA; varying float vDepth;
        void main() {
          vec3 p = position;
          p.y = mod(p.y + uTime * uSpeed * (0.5 + seed), uYMax);
          p.x += sin(uTime * 0.5 + seed * 40.0) * 0.25; p.z += cos(uTime * 0.4 + seed * 30.0) * 0.25;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); vDepth = -mv.z;
          vA = (0.4 + 0.6 * fract(seed * 7.3)) * (0.6 + 0.4 * sin(uTime * 3.0 + seed * 20.0)) * smoothstep(0.0, 0.6, p.y) * (1.0 - smoothstep(uYMax - 1.0, uYMax, p.y));
          gl_PointSize = uSize * (0.6 + seed) * (6.0 / max(vDepth, 0.5));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor, uFogColor; uniform float uFogDensity; varying float vA; varying float vDepth;
        void main() {
          float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          float fogF = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
          gl_FragColor = vec4(uColor * (1.0 - d * 2.0) * vA * (1.0 - fogF) * 1.6, 1.0);
        }`
    });
    const pts = new THREE.Points(g, m); scene.add(pts); return pts;
  };
  makePoints(phone ? 380 : 700, "#ff9a3d", 2.6, 0.18, 5.6);
  makePoints(phone ? 160 : 300, "#e8c98a", 1.6, 0.05, 5.8);

  // ---- marigold petals drifting at the gate ----
  const petalTex = new THREE.CanvasTexture(petal()); petalTex.colorSpace = THREE.SRGBColorSpace;
  const petalCount = phone ? 40 : 70;
  const petals = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.09), new THREE.MeshBasicMaterial({ map: petalTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: true }), petalCount);
  const petalData = Array.from({ length: petalCount }, () => ({ a: GATE_TH + 0.05 + rand() * 0.6, r: RIN + 0.8 + rand() * 4.4, y: rand() * 5, s: 0.15 + rand() * 0.25, rot: rand() * 6, spin: (rand() - 0.5) * 2 }));
  scene.add(petals);
  const dummy = new THREE.Object3D();

  // ---- composer ----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.95, 0.6, 0.68);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---- camera pose model (after the reference hall) ----
  const portrait = () => innerWidth < innerHeight;
  const WALK = () => portrait() ? { r: 15.3, yaw: -0.36, y: 1.75, pitch: -0.06 } : { r: 15.5, yaw: -0.28, y: 1.8, pitch: -0.08 };
  const GATE_POSE = { th: 0.5, r: MID, yaw: 0, y: 1.65, pitch: 0.12 };
  const pose = { th: GATE_POSE.th, r: GATE_POSE.r, yaw: portrait() ? -0.33 : -0.2, y: GATE_POSE.y, pitch: GATE_POSE.pitch };
  let mode = "gate", target = pose.th, glide = null, focused = -1, idleT = 0;
  const tmpDir = new THREE.Vector3();
  function applyPose() {
    const { th, r, yaw, y, pitch } = pose;
    camera.position.set(r * Math.cos(th), y, r * Math.sin(th));
    const t = new THREE.Vector3(Math.sin(th), 0, -Math.cos(th)), n = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
    tmpDir.copy(t).multiplyScalar(Math.cos(yaw)).addScaledVector(n, Math.sin(yaw));
    camera.lookAt(camera.position.x + tmpDir.x, y + pitch, camera.position.z + tmpDir.z);
  }
  function focusPose(i) {
    const f = frames[i], close = portrait() ? 3.9 : 3.15;
    return { th: wrapNear(f.th, pose.th), r: f.onOuter ? R - close : RIN + close, yaw: f.onOuter ? Math.PI / 2 : -Math.PI / 2, y: PY - (portrait() ? 0.45 : 0.25), pitch: 0 };
  }
  function glideTo(to, dur = 950, ease = { th: easeQuart, yaw: easeQuad, r: easeCubic, y: easeCubic, pitch: easeCubic }) {
    return new Promise((resolve) => {
      if (reduced) { Object.assign(pose, to); applyPose(); return resolve(); }
      glide = { from: { ...pose }, to, t0: performance.now(), dur, ease, resolve };
    });
  }
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h; camera.fov = w >= h ? 54 : 70; camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize(); applyPose();

  // ---- picking ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const tablets = frames.map((f) => f.tablet);
  function pick(x, y) {
    ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(tablets, false)[0];
    if (!hit || hit.distance > 14) return null;
    return { index: hit.object.userData.index, uv: hit.uv.clone() };
  }
  function screenRect(i) {
    const t = frames[i].tablet; t.updateWorldMatrix(true, false);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      const v = new THREE.Vector3(sx * PW / 2, sy * PH / 2, 0).applyMatrix4(t.matrixWorld).project(camera);
      const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight;
      x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
    });
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  }
  function ignite(i, uv) {
    frames.forEach((f, k) => { if (k !== i) f.target = 0; });
    const f = frames[i];
    f.mat.uniforms.uTouch.value.copy(uv || new THREE.Vector2(0.5, 0.55));
    f.glowT = reduced ? 1 : 0; f.target = 1;
  }

  // ---- loop ----
  let running = true, raf = 0, portalPower = 1;
  function frame() {
    raf = requestAnimationFrame(frame);
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    shared.uTime.value += dt;
    const now = performance.now();
    if (glide) {
      const t = Math.min(1, (now - glide.t0) / glide.dur), e = glide.ease;
      for (const k of ["th", "r", "yaw", "y", "pitch"]) pose[k] = glide.from[k] + (glide.to[k] - glide.from[k]) * (e[k] || easeCubic)(t);
      if (t >= 1) { const r = glide.resolve; glide = null; r(); }
    } else if (mode === "walk") {
      pose.th += (target - pose.th) * (reduced ? 1 : 1 - Math.exp(-dt / 0.36));
    } else if (mode === "gate" && !reduced) {
      idleT += dt; // slow push towards the gate, breathing
      pose.th = GATE_POSE.th - Math.min(idleT * 0.004, 0.08);
      pose.yaw = (portrait() ? -0.33 : -0.2) + Math.sin(idleT * 0.25) * 0.025; pose.y = GATE_POSE.y + Math.sin(idleT * 0.4) * 0.03;
    }
    applyPose();
    portalMat.uniforms.uPower.value += (portalPower - portalMat.uniforms.uPower.value) * Math.min(1, dt * 2);
    frames.forEach((f) => {
      const u = f.mat.uniforms;
      if (f.target > 0) { f.glowT = Math.min(1, f.glowT + dt / 1.5); u.uAmp.value = Math.min(1, u.uAmp.value + dt * 3); }
      else u.uAmp.value = Math.max(0, u.uAmp.value - dt * 1.2);
      u.uGlow.value = easeCubic(f.glowT);
      const fl = 1 + Math.sin(shared.uTime.value * 9 + f.seed) * 0.06 + Math.sin(shared.uTime.value * 23 + f.seed * 3) * 0.04;
      f.flame.scale.set(0.12 * fl, 0.24 * (2 - fl), 1);
      f.glow.material.opacity = 0.7 + (fl - 1) * 2;
    });
    petalData.forEach((p, k) => {
      if (!reduced) { p.y -= p.s * dt; p.rot += p.spin * dt; p.a += Math.sin(shared.uTime.value * 0.3 + k) * 0.0004; }
      if (p.y < 0) p.y = 5;
      dummy.position.set(p.r * Math.cos(p.a), p.y, p.r * Math.sin(p.a));
      dummy.rotation.set(p.rot, p.rot * 0.7, p.rot * 0.3); dummy.updateMatrix();
      petals.setMatrixAt(k, dummy.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
    composer.render(dt);
  }
  frame();

  const FRAME_ORDER = frames.map((_, i) => i);
  return {
    frames, screenRect, pick,
    get mode() { return mode; }, get focused() { return focused; },
    setRunning(v) { running = v; if (v) clock.getDelta(); },
    async enter() {
      portalPower = 2.6;
      await glideTo({ th: FIRST + 0.42, ...WALK() }, reduced ? 0 : 2300, { th: easeExpo, yaw: easeCubic, r: easeCubic, y: easeCubic, pitch: easeCubic });
      portalPower = 0.7; mode = "walk"; target = pose.th;
    },
    async home(dur = 2400) {
      frames.forEach((x) => (x.target = 0)); focused = -1; mode = "walk";
      await glideTo({ th: wrapNear(FIRST + 0.42, pose.th), ...WALK() }, dur, { th: easeCubic, yaw: easeCubic, r: easeCubic, y: easeCubic, pitch: easeCubic });
      target = pose.th;
    },
    nudge(d) { if (mode === "walk" && !glide) target += d; },
    walkTo(th, dur = 2600) { mode = "walk"; return glideTo({ th: wrapNear(th, pose.th), ...WALK() }, dur, { th: easeCubic, yaw: easeCubic, r: easeCubic, y: easeCubic, pitch: easeCubic }).then(() => { target = pose.th; }); },
    async focus(i, uv, dur = 950) {
      focused = i; mode = "focus"; ignite(i, uv);
      await glideTo(focusPose(i), dur);
    },
    async back() {
      if (mode !== "focus") return;
      const f = frames[focused]; frames.forEach((x) => (x.target = 0)); focused = -1;
      await glideTo({ th: wrapNear(f.th, pose.th) + 0.16, ...WALK() });
      mode = "walk"; target = pose.th;
    },
    neighbour(dir) {
      // next frame along the walk (forward = decreasing angle)
      const ref = focused >= 0 ? frames[focused].th : pose.th - 0.05;
      const sorted = FRAME_ORDER.map((i) => ({ i, d: wrapNear(frames[i].th, ref) - ref })).filter((o) => (dir > 0 ? o.d < -0.01 : o.d > 0.01));
      sorted.sort((a, b) => (dir > 0 ? b.d - a.d : a.d - b.d));
      return sorted.length ? sorted[0].i : focused;
    },
    frameAngle: (i) => frames[i].th,
    wallVerseAngle: () => pose.th - 0.35,
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); }
  };
}
