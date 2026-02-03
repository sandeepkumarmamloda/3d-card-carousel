import * as THREE from "three";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { Line2 } from "three/addons/lines/Line2.js";

// === Scene Setup ===
const scene = new THREE.Scene();

// Camera
const can = document.querySelector("canvas");
const camera = new THREE.PerspectiveCamera(60, can.clientWidth / can.clientHeight, 0.1, 1000);
camera.position.set(0, 0, 20);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas: can });
renderer.setSize(window.innerWidth, window.innerHeight, false);

// === Spring Line Setup ===
const segments = 2000;
const radius = 10;
const anglePerSegment = 1 / 6;
const totalHeight = (segments - 1) * anglePerSegment * 4;
const yOffset = totalHeight / 3.49;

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
const light = new THREE.DirectionalLight(0xffffff, 6);
light.position.set(10, 20, 10);
scene.add(light);

const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

// === Load 9 Textures (Custom Names) ===
const textureLoader = new THREE.TextureLoader();
const textureNames = [
  "rin-secon.jpg",
  "rin-third.jpg",
  "ishagi.jpg",
  "rin-sixth.jpg",
  "imp-image.jpg",
  "blue lock.jpg",
  "rin-improhincible.jpg",
  "rin_destroyer.jpg",
  "nagi-second.jpg"
];

const textures = textureNames.map(name => textureLoader.load(name));

// === Create 800 Cubes and Apply Textures Repeatedly ===
const numCubes = 500;
const speed = 0.000002;
const cubes = [];
const cubeGeometry = new THREE.BoxGeometry(4, 4, 4);

for (let i = 0; i < numCubes; i++) {
  const texture = textures[i % textures.length]; // Repeat 9 textures across 800 cubes
  const material = new THREE.MeshStandardMaterial({ map: texture });

  const cube = new THREE.Mesh(cubeGeometry, material);
  scene.add(cube);
  cubes.push({
    mesh: cube,
    t: i / numCubes, // initial offset
  });
}

// === Helpers ===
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

// === Animate ===
function animate() {
  cubes.forEach((cubeObj) => {
    cubeObj.t = (cubeObj.t + speed) % 1;
    const pos = getPointOnPath(cubeObj.t);
    cubeObj.mesh.position.copy(pos);
  });


  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
// ======================================================================
// function animate() {
//   cubes.forEach((cubeObj) => {
//     // Update t along the path
//     cubeObj.t = (cubeObj.t + speed) % 1;

//     // Get current position on the path
//     const pos = getPointOnPath(cubeObj.t);
//     cubeObj.mesh.position.copy(pos);

//     // Get tangent direction for rotation
//     const tangent = getTangentOnPath(cubeObj.t);

//     // Compute a rotation: look along the tangent direction
//     const axis = new THREE.Vector3();
//     const up = new THREE.Vector3(0, 1, 0); // or any other preferred up vector

//     // Create a quaternion that rotates 'up' vector to match the tangent
//     axis.crossVectors(up, tangent).normalize();
//     const radians = Math.acos(up.dot(tangent));
//     const quaternion = new THREE.Quaternion().setFromAxisAngle(axis, radians);

//     cubeObj.mesh.setRotationFromQuaternion(quaternion);
//   });

//   renderer.render(scene, camera);
//   requestAnimationFrame(animate);
// }
// animate();

// === Handle Window Resize ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  lineMaterial.resolution.set(window.innerWidth, window.innerHeight);
});
