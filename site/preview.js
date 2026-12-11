// Three.js ve STL yalnız bir parça açıldığında yüklenir.
const box = document.querySelector("#preview"),
  viewport = document.querySelector("#viewport");
const info = document.querySelector("#info"),
  toggle = document.querySelector("#direction");
let part, assembled, request, release;
function reset() {
  request?.abort();
  release?.();
  release = null;
  viewport.replaceChildren();
}
async function show() {
  reset();
  request = new AbortController();
  const { signal } = request;
  const path = "../hardware/stl/" + (assembled ? "yerinde/" : "") + part + ".stl";
  toggle.textContent = assembled ? "Baskı yönüne geç" : "Montaj yönüne geç";
  info.textContent = "Model yükleniyor…";
  try {
    const [T, { OrbitControls }, response] = await Promise.all([
      import("three"),
      import("../visuals/3b/vendor/three/OrbitControls.js"),
      fetch(path, { signal }),
    ]);
    if (!response.ok) throw Error();
    const data = new DataView(await response.arrayBuffer());
    if (signal.aborted) return;
    const n = data.getUint32(80, true);
    if (!n || data.byteLength !== 84 + n * 50) throw Error();
    const points = new Float32Array(n * 9);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 9; k++) points[i * 9 + k] = data.getFloat32(96 + i * 50 + k * 4, true);
    const renderer = new T.WebGLRenderer({ antialias: true });
    const canvas = renderer.domElement;
    viewport.append(canvas);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.BufferAttribute(points, 3));
    geometry.rotateX(-Math.PI / 2).center();
    geometry.computeBoundingSphere();
    const radius = geometry.boundingSphere.radius;
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(38, 1, 0.01, radius * 50);
    const material = new T.MeshStandardMaterial({ color: 0xe48a58, roughness: 0.66, side: T.DoubleSide });
    const mesh = new T.Mesh(geometry, material);
    const light = new T.DirectionalLight(0xfff3da, 2.6);
    light.position.set(2, 5, 2);
    scene.background = new T.Color(0x1d2025);
    scene.add(mesh, light, new T.HemisphereLight(0xe5f4ff, 0x99aacc, 1.65));
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.minDistance = radius * 0.5;
    controls.maxDistance = radius * 12;
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener("change", draw);
    function fit() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      camera.position.set(0.85, 1.15, 1.45).setLength((radius * 3.5) / Math.min(1, camera.aspect));
      controls.update();
      draw();
    }
    const observer = new ResizeObserver(fit);
    observer.observe(viewport);
    release = () => {
      observer.disconnect();
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
    fit();
    info.textContent =
      (assembled ? "Montaj yönü" : "Filament baskı yönü") +
      " · Sürükleyerek döndür, iki parmakla yakınlaştır. İndirme her zaman baskı yönündedir.";
  } catch {
    if (!signal.aborted)
      info.textContent = "3B görünüm açılamadı. STL dosyasını indirip dilimleyicide inceleyebilirsin.";
  }
}
if (box.showModal)
  for (const btn of document.querySelectorAll("[data-preview]")) {
    btn.hidden = false;
    btn.onclick = () => {
      part = btn.dataset.preview;
      assembled = false;
      const row = btn.closest("li");
      document.querySelector("#piece").textContent =
        row.querySelector("h3").textContent + " · " + row.querySelector("p").textContent;
      document.querySelector("#save").href = row.querySelector("[download]").href;
      box.showModal();
      show();
    };
  }
toggle.onclick = () => {
  assembled = !assembled;
  show();
};
box.onclose = reset;
