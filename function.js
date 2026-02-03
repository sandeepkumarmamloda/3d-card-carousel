import * as THREE from "three";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { Line2 } from "three/addons/lines/Line2.js";

// Scene
const scene = new THREE.Scene();

// Camera
const can = document.querySelector("canvas");
const camera = new THREE.PerspectiveCamera(60, can.clientWidth / can.clientHeight, 0.1, 1000);
camera.position.set(0, (window.innerWidth > 950) ? 0 : -1.7, (window.innerWidth > 950) ? 22 : 28);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas: can, antialias: true });
renderer.setSize(window.innerWidth * 1.3, window.innerHeight * 1.3, false);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setClearColor(0xffffff, 0);

// Spring Line Setup
const segments = 2000;
const radius = 10;
const anglePerSegment = 1 / 6;
const totalHeight = (segments - 1) * anglePerSegment * 4;
const yOffset = totalHeight / 3.819;

let points = [];
for (let i = 0; i < segments; i++) {
  const angle = i * anglePerSegment;
  const x = Math.cos(angle) * radius;
  const y = angle * 6 - yOffset;
  const z = Math.sin(angle) * radius;
  points.push(new THREE.Vector3(x, y, z));
}

const lineGeometry = new LineGeometry();
const positions = points.flatMap((point) => [point.x, point.y, point.z]);
lineGeometry.setPositions(positions);

const lineMaterial = new LineMaterial({
  color: 0xffffff,
  linewidth: 0,
  resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
});

const lineMesh = new Line2(lineGeometry, lineMaterial);
// scene.add(lineMesh);

// Lighting
const light = new THREE.DirectionalLight(0xff0000, 6);
light.position.set(10, 20, 10);
scene.add(light);

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

// Textures
const textureLoader = new THREE.TextureLoader();
const textureNames = [
  "Zenitsu Agatsuma.jpg",
  "download (12).jpg",
  "⚝• Inosuke 𖥣𖡡 ᴬᴵ.jpg",
  "download (13).jpg",
  "「煉獄 壁紙」の検索結果.jpg",
  "Nezuko Kamado.jpg",
  "download (14).jpg",
  "download (15).jpg",
  "download (16).jpg",
  "Tengen Uzui.jpg",
  "𝐌𝐮𝐢𝐜𝐡𝐢𝐫𝐨 𝐓𝐨𝐤𝐢𝐭𝐨.jpg",
  "download (17).jpg",
  "Gyomei Himejima.jpg",
  "Sanemi Shinazugawa wallpaper.jpg",
  "download (18).jpg",
];
const textures = textureNames.map(name => textureLoader.load(name, (tex) => {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipMapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
}));

// Planes
const numCubes = 800;
let speed = 0;
const cubes = [];
const planeGeometry = new THREE.PlaneGeometry(4, 6);

for (let i = 0; i < numCubes; i++) {
  const texture = textures[i % textures.length];
  const material = new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide });
  const plane = new THREE.Mesh(planeGeometry, material);
  scene.add(plane);
  cubes.push({
    mesh: plane,
    t: i / numCubes,
  });
}

// ────────────────────────────────────────────────
//   Wheel + Touch scrolling
// ────────────────────────────────────────────────

let lastTouchY = null;

function onWheel(event) {
  speed += event.deltaY * 0.000003;
}

function onTouchStart(event) {
  if (event.touches.length === 1) {
    lastTouchY = event.touches[0].clientY;
  }
}

function onTouchMove(event) {
  if (event.touches.length === 1 && lastTouchY !== null) {
    const currentY = event.touches[0].clientY;
    const deltaY = currentY - lastTouchY;
    speed += deltaY * 0.000032;
    lastTouchY = currentY;
    event.preventDefault();
  }
}

function onTouchEnd() {
  lastTouchY = null;
}

can.addEventListener("wheel", onWheel, { passive: false });
can.addEventListener("touchstart", onTouchStart, { passive: false });
can.addEventListener("touchmove", onTouchMove, { passive: false });
can.addEventListener("touchend", onTouchEnd, { passive: false });
can.addEventListener("touchcancel", onTouchEnd, { passive: false });

// ────────────────────────────────────────────────
//   Helpers
// ────────────────────────────────────────────────

function getPointOnPath(t) {
  const totalPoints = points.length;
  const scaledT = t * (totalPoints - 1);
  const index = Math.floor(scaledT);
  const nextIndex = Math.min(index + 1, totalPoints - 1);
  const lerpT = scaledT - index;

  const p1 = points[index];
  const p2 = points[nextIndex];

  return new THREE.Vector3().lerpVectors(p1, p2, lerpT);
}

function getTangentOnPath(t) {
  const delta = 0.001;
  const p1 = getPointOnPath(t);
  const p2 = getPointOnPath((t + delta) % 1);
  return new THREE.Vector3().subVectors(p2, p1).normalize();
}

// ────────────────────────────────────────────────
//   Drag-to-rotate (mouse + touch) + auto return to 0
// ────────────────────────────────────────────────

let isDragging = false;
let previousMouseX = 0;
let activeCube = null;
const targetRotations = new Map();      // key = mesh.id, value = target rotation.y

function getPointerCoords(event) {
  const rect = can.getBoundingClientRect();
  let clientX, clientY;

  if (event.touches && event.touches.length > 0) {
    clientX = event.touches[0].clientX;
    clientY = event.touches[0].clientY;
  } else {
    clientX = event.clientX;
    clientY = event.clientY;
  }

  return {
    x: ((clientX - rect.left) / rect.width) * 2 - 1,
    y: -((clientY - rect.top) / rect.height) * 2 + 1,
    clientX,
    clientY,
  };
}

function onPointerDown(event) {
  const { x, y, clientX } = getPointerCoords(event);

  raycaster.setFromCamera({ x, y }, camera);
  const intersects = raycaster.intersectObjects(cubes.map(c => c.mesh));

  if (intersects.length > 0) {
    activeCube = intersects[0].object;
    isDragging = true;
    previousMouseX = clientX;

    // Start from current rotation (smooth start)
    if (!targetRotations.has(activeCube.id)) {
      targetRotations.set(activeCube.id, activeCube.rotation.y);
    }

    lastTouchY = null; // prevent scroll during drag
    event.preventDefault();
  }
}

function onPointerMove(event) {
  const { x, y, clientX } = getPointerCoords(event);

  if (event.touches && event.touches.length > 0) {
    mouse.x = THREE.MathUtils.lerp(mouse.x, x, 0.4);
    mouse.y = THREE.MathUtils.lerp(mouse.y, y, 0.4);
  } else {
    mouse.x = x;
    mouse.y = y;
  }

  if (isDragging && activeCube) {
    event.preventDefault();
    const deltaX = clientX - previousMouseX;
    previousMouseX = clientX;

    const rotationSpeed = 0.005;
    let currentTarget = targetRotations.get(activeCube.id) || 0;
    currentTarget += deltaX * rotationSpeed;
    targetRotations.set(activeCube.id, currentTarget);
  }
}

function onPointerUp() {
  if (activeCube && isDragging) {
    // On release → set target back to default (0)
    targetRotations.set(activeCube.id, 0);
  }

  isDragging = false;
  activeCube = null;
}

can.addEventListener("mousedown", onPointerDown);
can.addEventListener("touchstart", onPointerDown, { passive: false });

window.addEventListener("mousemove", onPointerMove);
can.addEventListener("touchmove", onPointerMove, { passive: false });

window.addEventListener("mouseup", onPointerUp);
window.addEventListener("touchend", onPointerUp);
window.addEventListener("touchcancel", onPointerUp);

// ────────────────────────────────────────────────
//   ANIMATION LOOP
// ────────────────────────────────────────────────

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let lastTime = performance.now();

function animate() {
  const now = performance.now();
  const deltaTime = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  speed *= 0.95;

  cubes.forEach((cubeObj) => {
    cubeObj.t = (cubeObj.t + speed * deltaTime) % 1;
    if (cubeObj.t < 0) cubeObj.t += 1;

    const pos = getPointOnPath(cubeObj.t);
    cubeObj.mesh.position.copy(pos);

    // Hover scaling (still here but commented out logic)
    let targetScale = 1.0;
    // if (cubeObj.mesh === hoveredCube) targetScale = 1.28;

    const currentScale = cubeObj.mesh.scale.x || 1.0;
    const lerpSpeed = 4.8 * deltaTime;
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, lerpSpeed);
    cubeObj.mesh.scale.setScalar(newScale);

    // ─── Rotation with auto-return to 0 ───────────────────────────────
    const target = targetRotations.get(cubeObj.mesh.id);
    if (target !== undefined) {
      const current = cubeObj.mesh.rotation.y;
      const difference = target - current;

      // Smoothly move toward target (return speed)
      cubeObj.mesh.rotation.y += difference * 0.12;   // ← 0.08 = slower return, 0.18 = faster

      // Optional: clean up when almost there
      if (Math.abs(difference) < 0.004) {
        cubeObj.mesh.rotation.y = 0;
        targetRotations.delete(cubeObj.mesh.id);
      }
    }
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();

// Resize Handler
window.addEventListener("resize", () => {
  camera.aspect = can.clientWidth / can.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  lineMaterial.resolution.set(window.innerWidth, window.innerHeight);
});