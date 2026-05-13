import * as THREE from 'three';

// 1. SETUP THE WORLD
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Sky Blue

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 2. CREATE THE FLOOR (The Baseplate)
const floorGeometry = new THREE.PlaneGeometry(100, 100);
const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 }); // Dark Grey
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2; // Lay it flat
scene.add(floor);

// 3. CREATE THE PLAYER (The "Shark" Block)
const geometry = new THREE.BoxGeometry(1, 2, 1); // 1x2x1 block
const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 }); // Your signature Green
const player = new THREE.Mesh(geometry, material);
player.position.y = 1; // Stand on top of the floor
scene.add(player);

// 4. ADD LIGHT (Otherwise it's pitch black)
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 7.5);
scene.add(light);
scene.add(new THREE.AmbientLight(0x404040)); // Soft white light

camera.position.z = 5;
camera.position.y = 3;
camera.lookAt(player.position);

// 5. THE GAME LOOP (The Heartbeat)
function animate() {
    requestAnimationFrame(animate);
    
    // This is where we'll eventually add movement code
    renderer.render(scene, camera);
}

animate();