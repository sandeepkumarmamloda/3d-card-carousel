import * as THREE from "three";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { Line2 } from "three/addons/lines/Line2.js";
// import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// === Scene Setup ===
const scene = new THREE.Scene();

// Camera
const can = document.querySelector("canvas");
const camera = new THREE.PerspectiveCamera(60, can.clientWidth / can.clientHeight, 0.1, 1000);
camera.position.set(0, 0, 30);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas: can });
renderer.setSize(window.innerWidth, window.innerHeight, false);

// Controls
// const controls = new OrbitControls(camera, renderer.domElement);

// === Spring Line Setup ===
const segments = 2000;
const radius = 20;
const anglePerSegment = 1 / 6;
const totalHeight = (segments - 1) * anglePerSegment * 4;
const yOffset = totalHeight / 3.5003;

let points = [];
for (let i = 0; i < segments; i++) {
  const angle = i * anglePerSegment;
  const x = Math.cos(angle) * radius;
  const y = angle * 3 - yOffset;
  const z = Math.sin(angle) * radius;
  points.push(new THREE.Vector3(x, y, z));
}

// Line geometry and material
const lineGeometry = new LineGeometry();
const positions = points.flatMap((point) => [point.x, point.y, point.z]);
lineGeometry.setPositions(positions);

const lineMaterial = new LineMaterial({
  color: 0xffffff,
  linewidth: 0,
  resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
});

const lineMesh = new Line2(lineGeometry, lineMaterial);
scene.add(lineMesh);

// === Lighting ===
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 10);
scene.add(light);

const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

const numCubes = 800;
const speed = 0.000002;
const cubes = [];
const cubeGeometry = new THREE.BoxGeometry(4, 4, 4);
const cubeMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });

for (let i = 0; i < numCubes; i++) {
  const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
  scene.add(cube);
  cubes.push({
    mesh: cube,
    t: i / numCubes, // initial offset
  });
}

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

// === Animate (with rotation) ===
function animate() {
  // controls.update();

  cubes.forEach((cubeObj) => {
    cubeObj.t = (cubeObj.t + speed) % 1;

    // Position
    const pos = getPointOnPath(cubeObj.t);
    cubeObj.mesh.position.copy(pos);

    // Orientation (rotate to face path direction)
    // const tangent = getTangentOnPath(cubeObj.t);

    // // Assuming cube's "forward" is Y-axis; rotate Y to match tangent
    // const forward = new THREE.Vector3(0, 1, 0);
    // const quaternion = new THREE.Quaternion().setFromUnitVectors(forward, tangent);
    // cubeObj.mesh.quaternion.copy(quaternion);
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();

// === Handle Window Resize ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  lineMaterial.resolution.set(window.innerWidth, window.innerHeight);
});
