// Live 3D C.L.O.S.E.T. + Animated Wardrobe Rack for Deck Page 12 (#s-closet).
// Mirrors src/lib/closetGlb.js & src/lib/closetRackIdle.js: exact velvet/porcelain/brushed-gold
// materials, warm atelier reflections, articulated golden tentacle arms, auto-fitted camera,
// and smooth theater fly-bar rack hoist when the C.L.O.S.E.T. call button is clicked.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GLB_URL = './assets/closet-idle.glb';
const reduced = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);

const CLOSET_MATS = new Set([
  'Burgundy', 'Collar', 'Glint', 'Gold', 'Gold.001', 'GoldSeam',
  'Iris', 'Porcelain', 'Pupil', 'Satin', 'Sclera', 'Stitch',
]);
const WARM_GRADE = new THREE.Color('#edd6c0');
const VIEW_DIR = new THREE.Vector3(-0.02, -0.08, -2.62).normalize();
const ARM_RING = 0.31;
const FIT_MARGIN = 0.05;

function grain(material, scale, colour, rough) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying vec3 vGrain;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrain = position;');
    shader.fragmentShader = `varying vec3 vGrain;
float grainNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));
vec4 a=fract(sin(vec4(n,n+1.,n+57.,n+58.))*43758.5),b=fract(sin(vec4(n+113.,n+114.,n+170.,n+171.))*43758.5);
vec4 m=mix(a,b,f.z);vec2 k=mix(m.xz,m.yw,f.x);return mix(k.x,k.y,f.y);}
${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= 1. + ${colour.toFixed(3)} * (grainNoise(vGrain * ${scale}) - .5);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + ${rough.toFixed(3)} * (grainNoise(vGrain * ${scale} * .6) - .5), .05, 1.);`);
  };
  material.customProgramCacheKey = () => `grain-${scale}-${colour}`;
}

function dress(material) {
  const m = material;
  if (m.name === 'Burgundy') {
    Object.assign(m, { roughness: 0.86, sheen: 0.55, sheenRoughness: 0.45 });
    m.sheenColor?.set('#c2364a');
    grain(m, 'vec3(26.)', 0.34, 0.1);
  } else if (m.name === 'Gold') {
    grain(m, 'vec3(5.,34.,5.)', 0.09, 0.14);
  } else if (m.name === 'Collar') {
    grain(m, 'vec3(18.)', 0.07, 0.12);
  } else if (m.name === 'Porcelain') {
    grain(m, 'vec3(2.2)', 0.035, 0.08);
  }
  m.envMapIntensity = { Burgundy: 0.45, Satin: 0.25, Porcelain: 0.68, Collar: 0.62, Sclera: 0.58, Gold: 0.9 }[m.name] ?? 0.8;
  if (m.name === 'Satin') m.color.set('#171011');
  if (m.name === 'Porcelain') m.color.set('#f3d8c6');
}

function gradeMaterial(m) {
  if (m.userData.deckGraded) return;
  m.userData.deckGraded = true;
  if (CLOSET_MATS.has(m.name)) {
    dress(m);
  } else if (m.name === 'Mat_Chrome') {
    m.color.set('#e0c392');
    m.metalness = 0.92;
    m.roughness = 0.16;
    m.envMapIntensity = 0.95;
  } else if (m.name === 'Mat_HangerWood') {
    m.color.set('#b87c4b');
    m.roughness = 0.44;
    m.envMapIntensity = 0.55;
  } else if (m.name === 'Mat_BlackRubber') {
    m.color.set('#1f1514');
    m.roughness = 0.72;
    m.envMapIntensity = 0.35;
  } else {
    m.color.multiply(WARM_GRADE);
    m.envMapIntensity = 0.46;
  }
}

function makeRoomEnv(renderer) {
  const scene = new THREE.Scene();
  const shell = new THREE.SphereGeometry(20, 32, 24);
  const colours = [];
  const low = new THREE.Color('#5a3024');
  const mid = new THREE.Color('#b88f78');
  const high = new THREE.Color('#fff0dc');
  const at = shell.attributes.position;
  for (let i = 0; i < at.count; i += 1) {
    const h = at.getY(i) / 20;
    const c = h < 0.05
      ? low.clone().lerp(mid, clamp((h + 0.6) / 0.65, 0, 1))
      : mid.clone().lerp(high, clamp((h - 0.05) / 0.8, 0, 1));
    colours.push(c.r, c.g, c.b);
  }
  shell.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  scene.add(new THREE.Mesh(shell, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [where, size, power, tint] of [
    [[-8, 9, 11], 5, 3.6, '#fff4e6'],
    [[13, 2, 4], 5, 1.7, '#ffd9ad'],
    [[0, 14, -4], 9, 1.2, '#ffffff'],
  ]) {
    const panel = new THREE.Mesh(
      new THREE.CircleGeometry(size / 2, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power) })
    );
    panel.position.set(...where);
    panel.lookAt(0, 0, 0);
    scene.add(panel);
  }
  const maker = new THREE.PMREMGenerator(renderer);
  const map = maker.fromScene(scene, 0.03).texture;
  maker.dispose();
  return map;
}

function makeTentacle(parent, gold, seam) {
  const STEP = 0.34;
  const MOST = 160;
  const THICK = [0.31, 0.215];
  const profile = [[0.001, -0.5], [0.8, -0.5], [0.97, -0.4], [1, -0.05], [0.97, 0.36], [0.82, 0.5], [0.001, 0.5]];
  const barrel = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 24);
  const skin = new THREE.InstancedMesh(barrel, gold, MOST);
  const joints = new THREE.InstancedMesh(new THREE.TorusGeometry(0.86, 0.075, 8, 24).rotateX(Math.PI / 2), seam, MOST);
  for (const mesh of [skin, joints]) {
    mesh.frustumCulled = false;
    parent.add(mesh);
  }
  const curve = new THREE.CubicBezierCurve3();
  const pose = new THREE.Matrix4();
  const turned = new THREE.Quaternion();
  const Y = new THREE.Vector3(0, 1, 0);
  const lay = (s, c1, c2, w) => {
    curve.v0.copy(s);
    curve.v1.copy(c1);
    curve.v2.copy(c2);
    curve.v3.copy(w);
    curve.updateArcLengths();
    const long = curve.getLength();
    const n = clamp(Math.ceil(long / STEP), 4, MOST);
    const thick = (u) => THICK[0] + (THICK[1] - THICK[0]) * u;
    for (let i = 0; i < n; i += 1) {
      const u = (i + 0.5) / n;
      turned.setFromUnitVectors(Y, curve.getTangentAt(u));
      skin.setMatrixAt(i, pose.compose(curve.getPointAt(u), turned, new THREE.Vector3(thick(u), (long / n) * 1.1, thick(u))));
      turned.setFromUnitVectors(Y, curve.getTangentAt(i / n));
      joints.setMatrixAt(i, pose.compose(curve.getPointAt(i / n), turned, new THREE.Vector3(thick(i / n), thick(i / n), thick(i / n))));
    }
    for (const mesh of [skin, joints]) {
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
  return { lay, curve };
}

function fitCamera(camera, pts, margin = FIT_MARGIN) {
  const n = pts.length / 3;
  if (!n) return;
  const F = VIEW_DIR;
  const R = new THREE.Vector3().crossVectors(F, camera.up).normalize();
  const U = new THREE.Vector3().crossVectors(R, F);
  const a = new Float32Array(n);
  const b = new Float32Array(n);
  const f = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const x = pts[i * 3];
    const y = pts[i * 3 + 1];
    const z = pts[i * 3 + 2];
    a[i] = x * R.x + y * R.y + z * R.z;
    b[i] = x * U.x + y * U.y + z * U.z;
    f[i] = x * F.x + y * F.y + z * F.z;
  }
  const ty = (1 - margin) * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) / camera.zoom;
  const tx = ty * camera.aspect;
  const need = (c, k, s) => {
    let d = -Infinity;
    for (let i = 0; i < n; i += 1) d = Math.max(d, Math.abs(c[i] - s) / k - f[i]);
    return d;
  };
  const centre = (c, k) => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < n; i += 1) {
      lo = Math.min(lo, c[i]);
      hi = Math.max(hi, c[i]);
    }
    for (let i = 0; i < 40; i += 1) {
      const m1 = lo + (hi - lo) / 3;
      const m2 = hi - (hi - lo) / 3;
      if (need(c, k, m1) <= need(c, k, m2)) hi = m2;
      else lo = m1;
    }
    return (lo + hi) / 2;
  };
  const sx = centre(a, tx);
  const sy = centre(b, ty);
  let d = Math.max(need(a, tx, sx), need(b, ty, sy));
  let deepest = 0;
  for (let i = 0; i < n; i += 1) d = Math.max(d, camera.near * 2 - f[i]);
  for (let i = 0; i < n; i += 1) deepest = Math.max(deepest, f[i] + d);
  const aim = new THREE.Vector3().addScaledVector(R, sx).addScaledVector(U, sy);
  camera.position.copy(aim).addScaledVector(F, -d);
  camera.lookAt(aim);
  camera.far = Math.max(camera.far, deepest + 1);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
}

function mountCloset3D() {
  const host = document.getElementById('closet-3d-stage');
  const section = document.getElementById('s-closet');
  if (!host || !section) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'closet-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  scene.environment = makeRoomEnv(renderer);

  for (const [colour, power, where] of [
    ['#fff1e0', 1.35, [-6, 8, 9]],
    ['#ffe6d2', 0.45, [9, 0, 8]],
    ['#ffcf98', 1.45, [7, 5, -4]],
  ]) {
    const light = new THREE.DirectionalLight(colour, power);
    light.position.set(...where);
    scene.add(light);
  }
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x4e211b, 0.52));

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  let loopPts = null;
  let visible = false;
  let hoist = 0;

  const resize = () => {
    const w = Math.max(180, host.clientWidth || 380);
    const h = Math.max(180, host.clientHeight || 280);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (loopPts) fitCamera(camera, loopPts);
  };
  resize();
  new ResizeObserver(resize).observe(host);

  const io = new IntersectionObserver(
    (entries) => { visible = entries.some((e) => e.isIntersecting); },
    { threshold: 0.12 }
  );
  io.observe(section);

  new GLTFLoader().loadAsync(GLB_URL).then((gltf) => {
    const root = gltf.scene;
    scene.add(root);

    const rackGroup = new THREE.Group();
    rackGroup.name = 'RackHoistGroup';
    root.add(rackGroup);
    const closetNode = root.getObjectByName('Closet');
    for (const child of [...root.children]) {
      if (child !== rackGroup && child !== closetNode) {
        rackGroup.attach(child);
      }
    }

    let goldMat = null;
    let seamMat = null;
    root.traverse((node) => {
      if (!node.isMesh || !node.material) return;
      node.frustumCulled = false;
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      for (const m of mats) {
        gradeMaterial(m);
        if (m.name === 'Gold' || (!goldMat && m.name?.startsWith('Gold') && m.name !== 'GoldSeam')) goldMat = m;
        if (m.name === 'GoldSeam' || (!seamMat && m.name === 'Satin')) seamMat = m;
      }
    });

    const arms = [];
    if (closetNode && goldMat) {
      const armGold = goldMat.clone();
      armGold.vertexColors = false;
      const armSeam = (seamMat || goldMat).clone();
      armSeam.vertexColors = false;
      for (const side of ['L', 'R']) {
        const shoulder = closetNode.getObjectByName(`Shoulder${side}`);
        const elbow = closetNode.getObjectByName(`Elbow${side}`);
        const wrist = closetNode.getObjectByName(`Wrist${side}`);
        if (shoulder && elbow && wrist) {
          arms.push({ shoulder, elbow, wrist, tube: makeTentacle(closetNode, armGold, armSeam) });
        }
      }
    }

    const vS = new THREE.Vector3();
    const vE = new THREE.Vector3();
    const vW = new THREE.Vector3();
    const vC1 = new THREE.Vector3();
    const vC2 = new THREE.Vector3();
    const updateArms = () => {
      if (!arms.length || !closetNode) return;
      closetNode.updateWorldMatrix(true, true);
      for (const arm of arms) {
        arm.shoulder.getWorldPosition(vS); closetNode.worldToLocal(vS);
        arm.elbow.getWorldPosition(vE); closetNode.worldToLocal(vE);
        arm.wrist.getWorldPosition(vW); closetNode.worldToLocal(vW);
        vC1.copy(vS).lerp(vE, 1.12);
        vC2.copy(vW).lerp(vE, 0.55);
        arm.tube.lay(vS, vC1, vC2, vW);
      }
    };

    const mixer = new THREE.AnimationMixer(root);
    for (const clip of gltf.animations || []) {
      const action = mixer.clipAction(clip);
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.play();
    }

    const span = Math.max(0, ...(gltf.animations || []).map((c) => c.duration));
    const pts = [];
    const pt = new THREE.Vector3();
    const seen = new Map();
    for (let t = 0; t <= span; t += 0.25) {
      mixer.setTime(t);
      root.updateMatrixWorld(true);
      root.traverse((node) => {
        if (!node.isMesh || node.isInstancedMesh) return;
        const last = seen.get(node);
        if (last?.equals(node.matrixWorld)) return;
        seen.set(node, node.matrixWorld.clone());
        if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
        const { min, max } = node.geometry.boundingBox;
        for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
          pt.set(x, y, z).applyMatrix4(node.matrixWorld);
          pts.push(pt.x, pt.y, pt.z);
        }
      });
      if (arms.length && closetNode) {
        updateArms();
        for (const arm of arms) {
          for (let i = 0; i <= 10; i += 1) {
            const at = arm.tube.curve.getPoint(i / 10);
            for (const x of [-ARM_RING, ARM_RING]) for (const y of [-ARM_RING, ARM_RING]) for (const z of [-ARM_RING, ARM_RING]) {
              closetNode.localToWorld(pt.set(at.x + x, at.y + y, at.z + z));
              pts.push(pt.x, pt.y, pt.z);
            }
          }
        }
      }
    }

    mixer.setTime(2.2);
    loopPts = Float32Array.from(pts);
    resize();

    let low = Infinity;
    let high = -Infinity;
    for (let i = 1; i < loopPts.length; i += 3) {
      low = Math.min(low, loopPts[i]);
      high = Math.max(high, loopPts[i]);
    }
    const rackLift = high - low + 0.35;
    const callPosDesktop = new THREE.Vector3(-0.74, 1.16, 0.86);
    const callQuatDesktop = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.28, 0));
    const callPosPhone = new THREE.Vector3(0.0, 1.18, 0.88);
    const callQuatPhone = new THREE.Quaternion();

    const applyHoist = (h) => {
      const e = easeInOutCubic(h);
      rackGroup.position.y = e * rackLift;
      rackGroup.visible = h < 0.995;
      if (closetNode && e > 0.001) {
        const isPhone = window.innerWidth <= 600;
        closetNode.position.lerp(isPhone ? callPosPhone : callPosDesktop, e);
        closetNode.quaternion.slerp(isPhone ? callQuatPhone : callQuatDesktop, e);
      }
    };

    host.appendChild(canvas);
    updateArms();
    renderer.render(scene, camera);
    host.classList.add('is-3d-ready');

    if (reduced()) return;

    let lastTick = performance.now();
    const HOIST_DUR = 0.52;
    const tick = (now = performance.now()) => {
      requestAnimationFrame(tick);
      if (document.hidden || !visible) {
        lastTick = now;
        return;
      }
      const elapsed = now - lastTick;
      const target = host.dataset.called === '1' ? 1 : 0;
      if (elapsed < 28 && hoist === target) return;
      const dt = Math.min(elapsed / 1000, 0.05);
      lastTick = now;

      if (hoist !== target) {
        const step = dt / HOIST_DUR;
        hoist = target > hoist ? Math.min(1, hoist + step) : Math.max(0, hoist - step);
      }

      mixer.update(dt * (1 - hoist * 0.85));
      applyHoist(hoist);
      updateArms();
      renderer.render(scene, camera);
    };
    tick();
  }).catch((err) => {
    console.warn('[deck-closet-3d] fallback to 2D:', err);
  });
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', mountCloset3D);
} else {
  mountCloset3D();
}
