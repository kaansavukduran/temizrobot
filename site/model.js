import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { prints } from "../visuals/3b/baski.js";
import { scenes } from "./scenes.js";

const eased = (x) => x * x * (3 - 2 * x);
const V = T.Vector3;
const clamp = T.MathUtils.clamp;

// Durgun kabloların simülasyonunu her ziyarette tekrarlama. Eski veya eksik
// dosyada aynı kurucuyu önbelleksiz çalıştır. Montaj, robotun kablolarını kullanır.
async function build(name) {
  const id = name.startsWith("14") ? "01" : name.slice(0, 2);
  if (!["01", "06", "07", "08", "09", "10", "11", "12"].includes(id)) return scenes[name]();
  let data;
  try {
    const res = await fetch(new URL("./wires/" + id + ".bin", import.meta.url));
    if (!res.ok) throw Error("Kablo dosyası eksik");
    data = new Float32Array(await res.arrayBuffer());
  } catch {
    return scenes[name]();
  }
  let offset = 0;
  const stale = new Error("Kablo modeli değişti");
  function restore(ropes) {
    for (const r of ropes) {
      if (data[offset++] !== r.n || offset + 3 * r.n > data.length) throw stale;
      for (let i = 0; i < r.n; i++) {
        r.p[i].fromArray(data, offset);
        r.q[i].copy(r.p[i]);
        offset += 3;
      }
      if (r.p[0].distanceTo(r.A) > 0.001 || r.p.at(-1).distanceTo(r.B) > 0.001) throw stale;
    }
  }
  try {
    return await scenes[name](restore);
  } catch (error) {
    if (error !== stale) throw error;
    console.warn(stale.message);
    return scenes[name]();
  }
}

// Tek tuval ve tek kamera. Geometriler bağımsız model sayfalarıyla aynı kurucudan gelir.
function assemble({ PARTS, MOTIONS }) {
  const base = new T.Group(),
    root = new T.Group(),
    P = new Map();
  base.add(root);
  const mats = new Map();
  for (const def of PARTS) {
    const obj = def.build();
    root.add(obj);
    const meshes = [];
    obj.traverse((m) => {
      if (!m.isMesh) return;
      meshes.push(m);
      m.userData.part = def.id;
      // Özgün malzeme paylaşılabilir. Saydam görünüm için tek kopya yeter.
      const real = m.material;
      if (!mats.has(real)) {
        const ghost = real.clone();
        ghost.transparent = true;
        ghost.opacity = 0.085;
        ghost.depthWrite = false;
        ghost.side = T.FrontSide;
        mats.set(real, ghost);
      }
      m.userData.real = real;
    });
    P.set(def.id, { def, obj, meshes, home: obj.position.clone(), dir: new V(...def.explode) });
  }
  const ctx = { base, root, P, THREE: T };
  for (const motion of MOTIONS) motion.apply(0, ctx);
  const span = Math.max(...PARTS.map((d) => d.stage || 0)) + 1;
  for (const p of P.values()) p.box = new T.Box3().setFromObject(p.obj);
  return {
    base,
    P,
    focus(id, limit) {
      for (const p of P.values()) {
        p.obj.visible = !limit || !p.def.installStep || p.def.installStep <= limit;
        const faded = id && id !== p.def.id;
        for (const m of p.meshes) {
          m.material = faded ? mats.get(m.userData.real) : m.userData.real;
          m.renderOrder = faded ? 0 : 1;
        }
      }
    },
    explode(f) {
      for (const p of P.values()) {
        const t = clamp(f * (span * 0.5 + 0.5) - (p.def.stage || 0) * 0.5, 0, 1);
        p.obj.position.copy(p.home).addScaledVector(p.dir, eased(t));
      }
    },
    dispose() {
      const textures = new Set();
      for (const [real, ghost] of mats) {
        for (const v of Object.values(real)) if (v?.isTexture) textures.add(v);
        real.dispose();
        ghost.dispose();
      }
      for (const tex of textures) tex.dispose();
      base.traverse((m) => {
        m.geometry?.dispose();
        if (m.isInstancedMesh) m.dispose();
      });
    },
  };
}

// Parça kutularını kamera düzlemine yansıt. Küçük bir pin seçilse bile etrafındaki kartı da göster.
function framing(model, aspect, fov, id, apart, direction) {
  const bounds = new T.Box3(),
    boxes = [];
  for (const p of model.P.values()) {
    if (!p.obj.visible || p.box.isEmpty()) continue;
    const box = p.box.clone();
    if (apart) box.translate(p.dir);
    bounds.union(box);
    boxes.push(box);
  }
  const focus = model.P.get(id)?.box;
  const close = focus && !apart && !focus.isEmpty();
  const target = (close ? focus : bounds).getCenter(new V());
  const z = direction.clone().normalize();
  const x = new V().crossVectors(new V(0, 1, 0), z).normalize(),
    y = new V().crossVectors(z, x);
  const tan = Math.tan(T.MathUtils.degToRad(fov / 2));
  let distance = 0;
  for (const { min, max } of close ? [focus] : boxes) {
    for (const a of [min.x, max.x])
      for (const b of [min.y, max.y])
        for (const c of [min.z, max.z]) {
          const corner = new V(a, b, c).sub(target);
          const radius = Math.max(Math.abs(corner.dot(x)) / aspect, Math.abs(corner.dot(y)));
          distance = Math.max(distance, corner.dot(z) + (radius / tan) * (close ? 1.36 : 1.03));
        }
  }
  distance = Math.max(distance, close ? 1.35 : bounds.getSize(new V()).length() * 0.5);
  return { target, position: target.clone().addScaledVector(z, distance) };
}

export function workshop(canvas, onPick, failed) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const sun = new T.DirectionalLight(0xfff4e2, 2.5);
  sun.position.set(6, 10, 7);
  const rim = new T.DirectionalLight(0xcdefff, 2.1);
  rim.position.set(-5, 6, -8);
  scene.add(new T.HemisphereLight(0xfff9ed, 0xb7c9d5, 1.1), sun, rim);
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.04, 0.1, 100, { size: 64 }).texture;
  scene.environmentIntensity = 0.56;
  room.dispose();
  pmrem.dispose();
  const camera = new T.PerspectiveCamera(35, 1, 0.035, 1800);
  const controls = new OrbitControls(camera, canvas);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  controls.enablePan = false;
  controls.dampingFactor = 0.14;
  controls.minDistance = 0.45;
  controls.maxDistance = 370;
  const direction = new V(1.6, 1.2, 1.1);
  let model,
    file,
    id,
    amount = 0,
    apart = false,
    animation,
    frame,
    request = 0;

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    controls.enableDamping = !reduce.matches && !animation;
    if (animation) {
      const { start, from, to, initial } = animation;
      const t = reduce.matches ? 1 : eased(clamp((now - start) / 650, 0, 1));
      camera.position.lerpVectors(from.position, to.position, t);
      controls.target.lerpVectors(from.target, to.target, t);
      amount = T.MathUtils.lerp(initial, Number(apart), t);
      model.explode(amount);
      if (t === 1) animation = null;
      else schedule();
    }
    controls.update();
    renderer.render(scene, camera);
  }
  function aim(instant = false, keepAngle = false) {
    if (!model) return;
    const angle =
      keepAngle && camera.position.distanceTo(controls.target) > 0.01
        ? camera.position.clone().sub(controls.target)
        : direction;
    const to = framing(model, camera.aspect, camera.fov, id, apart, angle);
    if (!id && !apart && file.startsWith("01")) to.position.lerp(to.target, 0.2);
    const from = { position: camera.position.clone(), target: controls.target.clone() };
    animation = { start: instant ? -Infinity : performance.now(), initial: amount, from, to };
    schedule();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    aim(true, true);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  controls.addEventListener("change", schedule);
  controls.addEventListener("start", () => {
    if (animation) {
      animation = null;
      model.explode((amount = Number(apart)));
      schedule();
    }
  });
  const ray = new T.Raycaster();
  let down;
  canvas.addEventListener("pointerdown", (e) => {
    down = e.isPrimary ? e : null;
  });
  canvas.addEventListener("pointerup", (e) => {
    if (
      !model ||
      !down ||
      e.pointerId !== down.pointerId ||
      Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 6
    )
      return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2((2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height),
      camera,
    );
    const hits = ray
      .intersectObject(model.base)
      .filter((h) => model.P.get(h.object.userData.part)?.obj.visible);
    const chosen = hits.find((h) => h.object.userData.part === id) ?? hits[0];
    if (chosen) onPick(model.P.get(chosen.object.userData.part).def);
  });
  canvas.addEventListener("webglcontextlost", failed);
  return {
    async load(name) {
      const ticket = ++request;
      if (name !== file) {
        const data = await build(name);
        if (ticket !== request) return;
        const fresh = assemble(data);
        if (model) {
          scene.remove(model.base);
          model.dispose();
        }
        model = fresh;
        scene.add(model.base);
        animation = null;
        amount = 0;
        file = name;
      }
      return [...model.P.values()].map((p) => p.def);
    },
    printId(id) {
      return prints.find((p) => p.model === id)?.id || id.split("-")[0];
    },
    show(part, split = false, instant = false, limit) {
      if (part && !model.P.has(part)) throw Error("Parça bulunamadı " + file + " " + part);
      id = part;
      apart = split;
      model.focus(id, limit);
      aim(instant);
    },
  };
}
