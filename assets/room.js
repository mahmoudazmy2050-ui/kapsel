import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const R = { W: 3.6, H: 2.62, D: 3.0, backZ: -1.45, sideX: 1.8, deskY: 0.76 };

const POSES = {
  hero:   { z: 2.42, y: 1.46, lookY: 1.2, fov: 44 },
  ch0:    { z: 2.5,  y: 1.48, lookY: 1.2, fov: 44 },
  ch1:    { z: 2.2,  y: 1.52, lookY: 1.3, fov: 44 },
  ch2:    { z: 2.15, y: 1.5,  lookY: 1.28, fov: 44 },
  ch3:    { z: 2.05, y: 1.42, lookY: 1.16, fov: 45 },
  ch4:    { z: 2.4,  y: 1.46, lookY: 1.2, fov: 44 },
  config: { z: 2.62, y: 1.54, lookY: 1.24, fov: 44 },
  styles: { z: 2.46, y: 1.46, lookY: 1.2, fov: 44 }
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);

function rbox(w, h, d, r = 0.012) {
  const rad = Math.min(r, Math.min(w, h, d) / 2.05);
  return new RoundedBoxGeometry(w, h, d, 2, rad);
}

export function createRoom({ canvas, art }) {
  /* ---------------- renderer ---------------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060a);
  scene.fog = new THREE.Fog(0x05060a, 7.5, 17);

  const NO_POST = location.search.includes('nopost');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.02);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, POSES.hero.y, POSES.hero.z);
  camera.lookAt(0, POSES.hero.lookY, -0.9);

  /* ---------------- materials ---------------- */
  const M = {
    shell: new THREE.MeshStandardMaterial({ color: 0xe9eaee, roughness: 0.6, metalness: 0.04, envMapIntensity: 0.13 }),
    shell2: new THREE.MeshStandardMaterial({ color: 0xdadde3, roughness: 0.66, metalness: 0.03, envMapIntensity: 0.11 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x24272d, roughness: 0.45, metalness: 0.4, envMapIntensity: 0.5 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.5, metalness: 0.25 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xa6adb6, roughness: 0.32, metalness: 1, envMapIntensity: 1.0 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.9, metalness: 0.05 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd7e6ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.11, envMapIntensity: 2.0, side: THREE.DoubleSide }),
    glowWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f7ff, emissiveIntensity: 1.6, roughness: 1 }),
    glowAccent: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x6fe4ef, emissiveIntensity: 3.4, roughness: 1 }),
    accentPaint: new THREE.MeshStandardMaterial({ color: 0x6fe4ef, emissive: 0x6fe4ef, emissiveIntensity: 0.5, roughness: 0.4 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.25 }),
    fabric: new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.95, metalness: 0 }),
    seam: new THREE.MeshStandardMaterial({ color: 0x5d646d, roughness: 0.72, metalness: 0.15, envMapIntensity: 0.15 })
  };

  const shellMats = [M.shell, M.shell2];
  const accentMats = [M.glowAccent, M.accentPaint];

  /* ---------------- lights ---------------- */
  const hemi = new THREE.HemisphereLight(0xdfeaff, 0x2a2f38, 0.1);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffffff, 0.42);
  key.position.set(1.8, 3.2, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.4; key.shadow.camera.right = 2.4;
  key.shadow.camera.top = 3.0; key.shadow.camera.bottom = -0.4;
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 9;
  key.shadow.bias = -0.0012;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xcfe6ff, 0.16);
  fill.position.set(-2.4, 1.6, 2.2);
  scene.add(fill);

  const ceilLights = [];
  [-0.75, 0.75].forEach((x) => {
    const l = new THREE.PointLight(0xf2fbff, 0.6, 7, 2);
    l.position.set(x, 2.45, -0.55);
    scene.add(l);
    ceilLights.push(l);
  });

  const accentLights = [];
  [[-1.35, 0.95, -1.25], [1.35, 0.95, -1.25], [0, 1.1, -1.3]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight(0x6fe4ef, 0, 2.4, 2);
    l.position.set(x, y, z);
    scene.add(l);
    accentLights.push(l);
  });

  const screenLights = [];
  [-1.1, 0, 1.1].forEach((x) => {
    const l = new THREE.PointLight(0x6fe4ef, 0, 1.8, 2);
    l.position.set(x, 1.6, -0.95);
    scene.add(l);
    screenLights.push(l);
  });

  /* ---------------- groups ---------------- */
  const gShell = new THREE.Group();
  const gScreens = new THREE.Group();
  const gSound = new THREE.Group();
  const gDesk = new THREE.Group();
  const gTower = new THREE.Group();
  const gChair = new THREE.Group();
  const gLight = new THREE.Group();
  scene.add(gShell, gScreens, gSound, gDesk, gTower, gChair, gLight);

  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* ---------------- shell: floor, walls, ceiling ---------------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R.W + 1.4, R.D + 1.6), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.1);
  floor.receiveShadow = true;
  gShell.add(floor);

  add(gShell, rbox(R.W + 0.24, 0.1, R.D + 0.3, 0.02), M.shell2, 0, R.H + 0.03, 0.05);
  add(gShell, rbox(R.W + 0.24, R.H + 0.2, 0.12, 0.02), M.seam, 0, R.H / 2, R.backZ - 0.08);
  [-1, 1].forEach((s) => {
    add(gShell, rbox(0.12, R.H + 0.2, R.D + 0.3, 0.02), M.seam, s * (R.sideX + 0.06), R.H / 2, 0.05);
    // corner ribs
    add(gShell, rbox(0.14, R.H - 0.1, 0.14, 0.05), M.shell2, s * (R.sideX - 0.09), R.H / 2, R.backZ + 0.09);
    add(gShell, rbox(0.05, R.H - 0.3, 0.05, 0.02), M.dark, s * (R.sideX - 0.02), R.H / 2, R.backZ + 0.02);
  });

  // back wall panels
  const rows = [{ y: 0.44, h: 0.62 }, { y: 1.24, h: 0.74 }, { y: 2.06, h: 0.56 }];
  const cols = [-1.44, -0.72, 0, 0.72, 1.44];
  rows.forEach((row, ri) => {
    cols.forEach((x, ci) => {
      if (row.y < 1 && Math.abs(x) < 0.8) return; // desk area keeps a lower skirt instead
      const w = 0.68 - (ci === 2 ? 0.02 : 0);
      const p = add(gShell, rbox(w, row.h, 0.05, 0.014), ri === 2 ? M.shell : M.shell, x, row.y, R.backZ + 0.035);
      p.castShadow = false;
    });
  });
  // lower skirt behind desk
  add(gShell, rbox(1.7, 0.5, 0.04, 0.012), M.shell2, 0, 0.42, R.backZ + 0.03).castShadow = false;

  // central console greeble + vent
  add(gShell, rbox(0.62, 0.2, 0.09, 0.02), M.dark, 0, 2.0, R.backZ + 0.07);
  for (let i = 0; i < 3; i++) add(gShell, rbox(0.5, 0.018, 0.02, 0.006), M.black, 0, 1.96 + i * 0.035, R.backZ + 0.115);
  add(gShell, rbox(0.9, 0.05, 0.06, 0.014), M.dark, 0, 2.33, R.backZ + 0.05);

  // side wall panels + greebles
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const p = add(gShell, rbox(0.05, 0.62, 0.78, 0.014), M.shell, s * (R.sideX - 0.03), 0.62 + j * 0.72, -0.9 + i * 0.86);
        p.castShadow = false;
      }
    }
    // vertical duct
    add(gShell, rbox(0.12, 1.9, 0.16, 0.02), M.dark, s * (R.sideX - 0.1), 1.3, -1.25);
    // round port
    const port = add(gShell, new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24), M.dark, s * (R.sideX - 0.06), 1.62, -0.35);
    port.rotation.z = Math.PI / 2;
    const ring = add(gShell, new THREE.TorusGeometry(0.115, 0.012, 8, 28), M.metal, s * (R.sideX - 0.075), 1.62, -0.35);
    ring.rotation.y = Math.PI / 2;
    // vents
    for (let i = 0; i < 4; i++) add(gShell, rbox(0.02, 0.012, 0.42, 0.004), M.black, s * (R.sideX - 0.09), 0.3 + i * 0.05, 0.2).castShadow = false;
    // ceiling cables
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * (R.sideX - 0.14), 2.56, -1.4),
      new THREE.Vector3(s * (R.sideX - 0.2), 2.45, -0.6),
      new THREE.Vector3(s * (R.sideX - 0.16), 2.3, 0.3)
    ]);
    add(gShell, new THREE.TubeGeometry(curve, 24, 0.012, 6, false), M.rubber, 0, 0, 0).castShadow = false;
  });

  // ceiling detail
  add(gShell, rbox(1.9, 0.05, 0.8, 0.02), M.shell, 0, R.H - 0.06, -0.5).castShadow = false;
  for (let i = 0; i < 6; i++) add(gShell, rbox(1.7, 0.012, 0.02, 0.004), M.dark, 0, R.H - 0.1, -0.82 + i * 0.13).castShadow = false;
  [-0.75, 0.75].forEach((x) => {
    const p = add(gShell, rbox(0.34, 0.012, 0.34, 0.006), M.glowWhite, x, R.H - 0.12, 0.55);
    p.castShadow = false;
  });

  /* ---------------- desk ---------------- */
  const deskTop = 0.73;
  const seg = (w, d, x, z, ry) => {
    const m = add(gShell, rbox(w, 0.06, d, 0.02), M.shell, x, deskTop, z);
    m.rotation.y = ry;
    // front lip
    const lip = add(gShell, rbox(w, 0.035, 0.05, 0.012), M.shell2, x + Math.sin(ry) * d / 2, deskTop - 0.03, z + Math.cos(ry) * d / 2);
    lip.rotation.y = ry;
    return m;
  };
  seg(1.38, 0.72, 0, -0.6, 0);
  seg(1.02, 0.66, -1.02, -0.5, 0.16);
  seg(1.02, 0.66, 1.02, -0.5, -0.16);

  // cabinets
  [-1.02, 1.02].forEach((x) => {
    add(gShell, rbox(0.64, 0.68, 0.6, 0.02), M.shell, x, 0.34, -0.46);
    for (let i = 0; i < 3; i++) add(gShell, rbox(0.6, 0.008, 0.012, 0.003), M.dark, x, 0.16 + i * 0.19, -0.155).castShadow = false;
    add(gShell, rbox(0.5, 0.02, 0.02, 0.008), M.dark, x, 0.56, -0.16).castShadow = false;
  });
  add(gShell, rbox(1.3, 0.44, 0.05, 0.015), M.shell2, 0, 0.5, -0.98).castShadow = false;
  // foot mat
  const mat = add(gShell, new THREE.PlaneGeometry(1.9, 0.9), M.fabric, 0, 0.004, 0.5);
  mat.rotation.x = -Math.PI / 2; mat.castShadow = false;

  /* ---------------- screens ---------------- */
  const artTex = {};
  const texLoader = new THREE.TextureLoader();
  Object.entries(art).forEach(([k, url]) => {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    artTex[k] = t;
  });

  const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const FRAG = `
    uniform sampler2D uArt; uniform sampler2D uText; uniform vec3 uAccent;
    uniform float uArtOn; uniform float uTextOn; uniform float uReveal;
    varying vec2 vUv;
    void main(){
      vec3 art = texture2D(uArt, vUv).rgb;
      float l = clamp(dot(art, vec3(0.299,0.587,0.114)) * 1.35, 0.0, 1.0);
      vec3 tint = mix(vec3(0.01,0.014,0.022), uAccent, smoothstep(0.015,0.8,l));
      tint *= (0.22 + 1.5*l);
      vec4 t = texture2D(uText, vUv);
      vec3 col = mix(vec3(0.015,0.019,0.026), tint, uArtOn);
      col = mix(col, t.rgb, t.a * uTextOn);
      gl_FragColor = vec4(col * uReveal, 1.0);
    }`;

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  const screens = [];
  const screenDefs = [
    { w: 1.14, h: 0.47, x: 0, z: -1.24, ry: 0, art: 'mecha' },
    { w: 1.1, h: 0.46, x: -1.15, z: -1.12, ry: 0.3, art: 'city' },
    { w: 1.1, h: 0.46, x: 1.15, z: -1.12, ry: -0.3, art: 'corridor' }
  ];

  screenDefs.forEach((d, i) => {
    const g = new THREE.Group();
    g.position.set(d.x, 1.66, d.z);
    g.rotation.y = d.ry;
    // frame
    const frame = add(g, rbox(d.w + 0.035, d.h + 0.035, 0.045, 0.012), M.black, 0, 0, 0);
    frame.castShadow = true;
    // screen face
    const cv = makeCanvas(1024, 440);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const uniforms = {
      uArt: { value: artTex[d.art] },
      uText: { value: tex },
      uAccent: { value: new THREE.Color(0x6fe4ef) },
      uArtOn: { value: 1 },
      uTextOn: { value: 0 },
      uReveal: { value: 1 }
    };
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(d.w - 0.02, d.h - 0.02),
      new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG })
    );
    face.position.z = 0.026;
    g.add(face);
    // arm to wall
    const arm = add(g, rbox(0.05, 0.05, Math.abs(d.z - R.backZ) + 0.1, 0.012), M.dark, 0, 0, -(Math.abs(d.z - R.backZ) + 0.1) / 2 - 0.02);
    arm.castShadow = false;
    gScreens.add(g);
    screens.push({ group: g, canvas: cv, ctx: cv.getContext('2d'), tex, uniforms, def: d });
  });

  /* ---------------- sound ---------------- */
  const speaker = (x) => {
    const g = new THREE.Group();
    g.position.set(x, deskTop + 0.14, -0.62);
    add(g, rbox(0.17, 0.27, 0.19, 0.018), M.shell, 0, 0, 0);
    const cone = add(g, new THREE.CylinderGeometry(0.062, 0.062, 0.016, 24), M.dark, 0, -0.03, 0.096);
    cone.rotation.x = Math.PI / 2;
    const tw = add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), M.dark, 0, 0.075, 0.096);
    tw.rotation.x = Math.PI / 2;
    add(g, rbox(0.2, 0.014, 0.2, 0.006), M.shell2, 0, -0.145, 0).castShadow = false;
    gSound.add(g);
  };
  speaker(-0.6); speaker(0.6);

  // headphones on a stand
  (() => {
    const g = new THREE.Group();
    g.position.set(-1.06, deskTop, -0.44);
    add(g, new THREE.CylinderGeometry(0.09, 0.1, 0.014, 24), M.shell2, 0, 0.007, 0);
    add(g, new THREE.CylinderGeometry(0.011, 0.011, 0.28, 12), M.metal, 0, 0.14, 0);
    const band = add(g, new THREE.TorusGeometry(0.075, 0.011, 8, 26, Math.PI), M.shell, 0, 0.28, 0);
    band.rotation.z = 0;
    [-1, 1].forEach((s) => {
      const cup = add(g, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), M.shell, s * 0.075, 0.245, 0);
      cup.rotation.z = Math.PI / 2;
      const pad = add(g, new THREE.CylinderGeometry(0.032, 0.032, 0.012, 20), M.rubber, s * 0.093, 0.245, 0);
      pad.rotation.z = Math.PI / 2;
    });
    gSound.add(g);
  })();

  /* ---------------- desk kit ---------------- */
  (() => {
    const g = new THREE.Group();
    g.position.set(0, deskTop + 0.03, -0.56);
    // keyboard
    add(g, rbox(0.4, 0.022, 0.13, 0.008), M.shell2, 0, 0, 0);
    const keyGeo = new THREE.BoxGeometry(0.024, 0.008, 0.024);
    const keyMat = M.dark;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) {
      const k = new THREE.Mesh(keyGeo, keyMat);
      k.position.set(-0.175 + c * 0.027, 0.014, -0.042 + r * 0.028);
      k.castShadow = false;
      g.add(k);
    }
    // mouse
    const mouse = add(g, rbox(0.062, 0.028, 0.1, 0.013), M.shell2, 0.28, 0.006, 0.02);
    mouse.rotation.y = -0.12;
    // stream deck
    add(g, rbox(0.14, 0.018, 0.09, 0.008), M.shell2, -0.28, 0.002, 0.01);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.006, 0.02), M.dark);
      b.position.set(-0.28 - 0.048 + c * 0.024, 0.013, -0.018 + r * 0.024);
      b.castShadow = false;
      g.add(b);
    }
    // touch puck
    add(g, rbox(0.08, 0.024, 0.08, 0.01), M.shell2, 0, 0.004, 0.17);
    gDesk.add(g);
  })();

  /* ---------------- tower ---------------- */
  (() => {
    const g = new THREE.Group();
    g.position.set(1.2, deskTop, -0.58);
    add(g, rbox(0.32, 0.46, 0.3, 0.012), M.dark, 0, 0.23, 0).castShadow = true;
    add(g, rbox(0.29, 0.43, 0.26, 0.008), M.glass, 0, 0.23, 0).castShadow = false;
    // internals
    add(g, rbox(0.24, 0.34, 0.012, 0.004), M.black, 0, 0.25, -0.1);
    add(g, rbox(0.2, 0.06, 0.12, 0.01), M.dark, 0, 0.28, 0.0);
    add(g, rbox(0.2, 0.008, 0.12, 0.004), M.glowAccent, 0, 0.31, 0.0).castShadow = false;
    for (let i = 0; i < 3; i++) {
      const fan = add(g, new THREE.CylinderGeometry(0.055, 0.055, 0.014, 22), M.dark, 0, 0.1 + i * 0.12, 0.1);
      fan.rotation.x = Math.PI / 2;
      const ring = add(g, new THREE.TorusGeometry(0.052, 0.006, 6, 24), M.glowAccent, 0, 0.1 + i * 0.12, 0.11);
      ring.castShadow = false;
    }
    add(g, rbox(0.24, 0.09, 0.24, 0.01), M.dark, 0, 0.045, 0);
    // cables
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0.42, -0.06),
      new THREE.Vector3(0.04, 0.34, 0.02),
      new THREE.Vector3(-0.02, 0.24, 0.06)
    ]);
    add(g, new THREE.TubeGeometry(c1, 20, 0.008, 5, false), M.rubber, 0, 0, 0).castShadow = false;
    gTower.add(g);
  })();

  /* ---------------- chair ---------------- */
  (() => {
    const g = new THREE.Group();
    g.position.set(0, 0, 0.5);
    g.rotation.y = Math.PI;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spoke = add(g, rbox(0.3, 0.022, 0.06, 0.01), M.dark, Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15);
      spoke.rotation.y = a;
      const cast = add(g, new THREE.SphereGeometry(0.026, 12, 10), M.rubber, Math.sin(a) * 0.3, 0.032, Math.cos(a) * 0.3);
      cast.castShadow = false;
    }
    add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 16), M.metal, 0, 0.19, 0);
    add(g, rbox(0.5, 0.09, 0.5, 0.035), M.shell, 0, 0.42, 0);
    const back = add(g, rbox(0.46, 0.56, 0.11, 0.05), M.shell, 0, 0.73, -0.21);
    back.rotation.x = -0.12;
    [-1, 1].forEach((s) => {
      const bol = add(g, rbox(0.08, 0.44, 0.11, 0.035), M.shell2, s * 0.225, 0.71, -0.18);
      bol.rotation.x = -0.12;
      const arm = add(g, rbox(0.07, 0.05, 0.26, 0.02), M.dark, s * 0.28, 0.62, 0.02);
      add(g, new THREE.CylinderGeometry(0.016, 0.016, 0.16, 10), M.metal, s * 0.28, 0.52, 0.02);
      // accent piping
      const pipe = add(g, rbox(0.01, 0.5, 0.012, 0.004), M.accentPaint, s * 0.145, 0.76, -0.168);
      pipe.rotation.x = -0.12;
      pipe.castShadow = false;
    });
    const head = add(g, rbox(0.28, 0.12, 0.1, 0.04), M.shell, 0, 1.0, -0.25);
    head.rotation.x = -0.2;
    gChair.add(g);
  })();

  /* ---------------- light strips ---------------- */
  const strip = (w, h, d, x, y, z, ry = 0) => {
    const s = add(gLight, new THREE.BoxGeometry(w, h, d), M.glowAccent, x, y, z);
    s.rotation.y = ry;
    s.castShadow = false;
    return s;
  };
  strip(3.24, 0.014, 0.02, 0, 0.8, R.backZ + 0.06);
  strip(1.34, 0.012, 0.02, 0, deskTop - 0.055, -0.24);
  strip(0.98, 0.012, 0.02, -1.02, deskTop - 0.055, -0.16, 0.16);
  strip(0.98, 0.012, 0.02, 1.02, deskTop - 0.055, -0.16, -0.16);
  strip(0.56, 0.012, 0.02, -1.02, 0.05, -0.16);
  strip(0.56, 0.012, 0.02, 1.02, 0.05, -0.16);
  strip(0.014, 1.7, 0.014, -1.74, 1.1, -0.5);
  strip(0.014, 1.7, 0.014, 1.74, 1.1, -0.5);
  strip(3.24, 0.014, 0.02, 0, 2.55, R.backZ + 0.06);

  /* ---------------- post ---------------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.55, 1.42);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------------- state ---------------- */
  const items = {
    screens: { group: gScreens, on: 0, cur: 0 },
    sound: { group: gSound, on: 0, cur: 0 },
    desk: { group: gDesk, on: 0, cur: 0 },
    tower: { group: gTower, on: 0, cur: 0 },
    chair: { group: gChair, on: 0, cur: 0 },
    light: { group: gLight, on: 0, cur: 0 }
  };
  const accent = new THREE.Color(0x6fe4ef);
  const accentTarget = new THREE.Color(0x6fe4ef);
  const shellTarget = new THREE.Color(0xe9eaee);
  const shell2Target = new THREE.Color(0xdadde3);

  let pose = { ...POSES.hero };
  let poseTarget = { ...POSES.hero };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let textOn = 0, textOnTarget = 0;
  let artOn = 1;
  let running = false;
  let portrait = false;

  function setItems(next) {
    Object.entries(next).forEach(([k, v]) => { if (items[k]) items[k].on = v ? 1 : 0; });
  }

  function setStyle(style) {
    accentTarget.set(style.accent);
    const black = new THREE.Color(style.shell);
    shellTarget.copy(black);
    shell2Target.set(style.shell).multiplyScalar(1.06);
    M.dark.color.set(style.dark);
    // swap centre-screen art for the style
    if (artTex[style.art]) screens[0].uniforms.uArt.value = artTex[style.art];
  }

  function setPose(name) {
    const p = POSES[name] || POSES.hero;
    poseTarget = { ...p };
  }

  function setTextVisible(v) { textOnTarget = v ? 1 : 0; }

  /* ---------------- screen text ---------------- */
  const FONT_AR = "'IBM Plex Sans Arabic','Inter',sans-serif";
  const FONT_EN = "'Inter',sans-serif";

  function paintScreen(i, { num, label, title, bullets, lang }) {
    const s = screens[i];
    const ctx = s.ctx;
    const W = s.canvas.width, H = s.canvas.height;
    const ar = lang === 'ar';
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.direction = ar ? 'rtl' : 'ltr';
    ctx.textBaseline = 'middle';

    if (i === 1) {
      // left panel: number + label
      ctx.textAlign = ar ? 'right' : 'left';
      const x = ar ? W - 70 : 70;
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.font = `600 ${num && num.length > 2 ? 150 : 190}px ${FONT_EN}`;
      ctx.fillText(num || '', x, H * 0.4);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.9;
      ctx.font = `600 30px ${ar ? FONT_AR : FONT_EN}`;
      ctx.fillStyle = accent.getStyle();
      ctx.fillText(ar ? label : label.toUpperCase(), x, H * 0.78);
    } else if (i === 0) {
      // centre: headline
      ctx.textAlign = 'center';
      const lines = title || [];
      const size = ar ? 62 : 66;
      ctx.font = `600 ${size}px ${ar ? FONT_AR : FONT_EN}`;
      ctx.fillStyle = 'rgba(255,255,255,0.97)';
      const lh = size * (ar ? 1.35 : 1.12);
      const startY = H / 2 - ((lines.length - 1) * lh) / 2;
      lines.forEach((ln, k) => ctx.fillText(ln, W / 2, startY + k * lh));
    } else {
      // right panel: bullets
      const list = bullets || [];
      ctx.textAlign = ar ? 'right' : 'left';
      const x = ar ? W - 90 : 90;
      ctx.font = `500 ${ar ? 40 : 38}px ${ar ? FONT_AR : FONT_EN}`;
      const gap = 78;
      const startY = H / 2 - ((list.length - 1) * gap) / 2;
      list.forEach((b, k) => {
        const y = startY + k * gap;
        ctx.fillStyle = accent.getStyle();
        ctx.beginPath();
        ctx.arc(ar ? x + 22 : x - 26, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillText(b, x, y);
      });
    }
    ctx.restore();
    s.tex.needsUpdate = true;
  }

  function setChapterContent(data, lang) {
    if (!data) return;
    const title = data.titleLines || [];
    paintScreen(0, { title, lang });
    paintScreen(1, { num: data.num, label: data.label, lang });
    paintScreen(2, { bullets: data.bullets || [], lang });
  }

  function clearScreens() {
    screens.forEach((s) => { s.ctx.clearRect(0, 0, s.canvas.width, s.canvas.height); s.tex.needsUpdate = true; });
  }

  /* ---------------- resize ---------------- */
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    portrait = camera.aspect < 1;
    camera.fov = portrait ? 52 : (poseTarget.fov || 40);
    camera.updateProjectionMatrix();
    bloom.setSize(w, h);
  }

  /* ---------------- loop ---------------- */
  const clock = new THREE.Clock();
  let t = 0;

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;

    // accent + shell lerp
    accent.lerp(accentTarget, Math.min(1, dt * 3.4));
    M.shell.color.lerp(shellTarget, Math.min(1, dt * 3.4));
    M.shell2.color.lerp(shell2Target, Math.min(1, dt * 3.4));
    accentMats.forEach((m) => m.emissive.copy(accent));
    accentMats.forEach((m) => m.color.copy(accent));
    screens.forEach((s) => s.uniforms.uAccent.value.copy(accent));
    accentLights.forEach((l) => l.color.copy(accent));
    screenLights.forEach((l) => l.color.copy(accent));

    // item states
    Object.values(items).forEach((it) => {
      it.cur += (it.on - it.cur) * Math.min(1, dt * 5.5);
      const e = ease(clamp(it.cur, 0, 1));
      it.group.visible = it.cur > 0.004;
      const s = 0.82 + 0.18 * e;
      it.group.scale.setScalar(s);
      it.group.position.y = (1 - e) * -0.06;
    });

    // light intensity from the light toggle
    const lightAmt = ease(items.light.cur);
    M.glowAccent.emissiveIntensity = 0.35 + 3.5 * lightAmt;
    accentLights.forEach((l, i) => { l.intensity = lightAmt * (i === 2 ? 0.35 : 0.55); });
    const scrAmt = ease(items.screens.cur);
    screenLights.forEach((l) => { l.intensity = scrAmt * 0.32; });

    // screens uniforms
    textOn += (textOnTarget - textOn) * Math.min(1, dt * 6);
    screens.forEach((s) => {
      s.uniforms.uReveal.value = 0.04 + 0.96 * scrAmt;
      s.uniforms.uTextOn.value = textOn;
      s.uniforms.uArtOn.value = 1;
    });

    // camera pose
    pose.z += (poseTarget.z - pose.z) * Math.min(1, dt * 2.2);
    pose.y += (poseTarget.y - pose.y) * Math.min(1, dt * 2.2);
    pose.lookY += (poseTarget.lookY - pose.lookY) * Math.min(1, dt * 2.2);
    const pz = pose.z + (portrait ? 0.85 : 0);
    const fovT = portrait ? 52 : poseTarget.fov;
    camera.fov += (fovT - camera.fov) * Math.min(1, dt * 3);
    camera.updateProjectionMatrix();

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    const drift = Math.sin(t * 0.35) * 0.006;
    camera.position.set(pointer.x * 0.16, pose.y + pointer.y * 0.07, pz);
    camera.lookAt(pointer.x * 0.06, pose.lookY + pointer.y * 0.02 + drift, -0.9);

    if (NO_POST) renderer.render(scene, camera); else composer.render();
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);

  function start() {
    if (running) return;
    running = true;
    clock.start();
    frame();
  }

  return {
    start,
    setItems,
    setStyle,
    setPose,
    setTextVisible,
    setChapterContent,
    clearScreens,
    pointer,
    renderer,
    screens,
    setRunning(v) { running = v; if (v) { clock.start(); frame(); } },
    dispose() { running = false; renderer.dispose(); }
  };
}
