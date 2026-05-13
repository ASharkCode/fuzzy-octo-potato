import * as THREE from 'three';
import { io } from "https://cdn.socket.io/4.8.3/socket.io.esm.min.js";

// REPLACE THIS with your Railway URL after you deploy the server
const socket = io("http://localhost:3000"); 

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Sky
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// LIGHTING
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 7.5);
scene.add(light, new THREE.AmbientLight(0x404040));

// BASEPLATE
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// PLAYER DICTIONARY
const otherPlayers = {};
let playerBox;

// INITIALIZE MY PLAYER
function createPlayer(id, data, isLocal) {
    const geometry = new THREE.BoxGeometry(1, 2, 1);
    const material = new THREE.MeshStandardMaterial({ color: isLocal ? 0x00ff00 : 0xffffff });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(data.x, 1, data.z);
    scene.add(mesh);
    return mesh;
}

// SOCKET LOGIC
socket.on('currentPlayers', (players) => {
    Object.keys(players).forEach((id) => {
        if (id === socket.id) {
            playerBox = createPlayer(id, players[id], true);
        } else {
            otherPlayers[id] = createPlayer(id, players[id], false);
        }
    });
});

socket.on('newPlayer', (data) => {
    otherPlayers[data.id] = createPlayer(data.id, data.info, false);
});

socket.on('playerMoved', (data) => {
    if (otherPlayers[data.id]) {
        otherPlayers[data.id].position.set(data.pos.x, 1, data.pos.z);
    }
});

socket.on('playerDisconnected', (id) => {
    if (otherPlayers[id]) {
        scene.remove(otherPlayers[id]);
        delete otherPlayers[id];
    }
});

// MOVEMENT CONTROLS
const keys = {};
window.onkeydown = (e) => keys[e.key.toLowerCase()] = true;
window.onkeyup = (e) => keys[e.key.toLowerCase()] = false;

function update() {
    if (playerBox) {
        const speed = 0.1;
        let moved = false;

        if (keys['w']) { playerBox.position.z -= speed; moved = true; }
        if (keys['s']) { playerBox.position.z += speed; moved = true; }
        if (keys['a']) { playerBox.position.x -= speed; moved = true; }
        if (keys['d']) { playerBox.position.x += speed; moved = true; }

        if (moved) {
            socket.emit('playerMovement', { x: playerBox.position.x, z: playerBox.position.z });
            camera.position.set(playerBox.position.x, 5, playerBox.position.z + 10);
            camera.lookAt(playerBox.position);
        }
    }
}

// GAME LOOP
function animate() {
    requestAnimationFrame(animate);
    update();
    renderer.render(scene, camera);
}
animate();
