/**
 * EduHeroes Fairytale 3D WebGL Engine
 * Shrek-inspired storybook aesthetic: Emerald swamp hills, stone castle, fireflies, and animated Cube Pet
 * 100% Offline Three.js (r128)
 */

let scene, camera, renderer, petHero, fireflies;
let clock = new THREE.Clock();
let isCelebrating = false;
let celebrationTime = 0;

function initFairytale3D(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  // 1. Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1e13);
  scene.fog = new THREE.FogExp2(0x0c1e13, 0.025);

  // 2. Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 12, 28);
  camera.lookAt(0, 2, 0);

  // 3. Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // 4. Lighting (Warm storybook golden-hour + emerald moonlight)
  const ambientLight = new THREE.AmbientLight(0x2d5a3c, 0.7);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xf59e0b, 1.2);
  sunLight.position.set(20, 30, 15);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  scene.add(sunLight);

  const swampLight = new THREE.PointLight(0x10b981, 1.5, 30);
  swampLight.position.set(-8, 3, 4);
  scene.add(swampLight);

  // 5. Procedural Emerald Hills
  buildTerrain();

  // 6. Fairytale Stone Castle Towers
  buildCastle();

  // 7. Stylized Swamp Pond
  buildSwampPond();

  // 8. Animated Cube Pet Hero
  buildCubePetHero();

  // 9. Floating Glowing Fireflies
  buildFireflies();

  // 10. Window resize
  window.addEventListener('resize', () => {
    if (!container) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // 11. Mouse orbit drag
  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };
  container.addEventListener('mousedown', (e) => {
    isDragging = true;
    prevMouse = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('mouseup', () => isDragging = false);
  container.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - prevMouse.x;
    const deltaY = e.clientY - prevMouse.y;
    camera.position.x += deltaX * 0.05;
    camera.position.y -= deltaY * 0.05;
    camera.position.y = Math.max(4, Math.min(25, camera.position.y));
    camera.lookAt(0, 2, 0);
    prevMouse = { x: e.clientX, y: e.clientY };
  });

  animate();
}

function buildTerrain() {
  const geo = new THREE.PlaneGeometry(80, 80, 32, 32);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // rolling hills formula
    const y = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 2.5 + Math.sin(z * 0.05) * 1.5;
    pos.setY(i, y);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x1b4329,
    roughness: 0.8,
    metalness: 0.1,
    flatShading: true
  });
  const terrain = new THREE.Mesh(geo, mat);
  terrain.receiveShadow = true;
  terrain.position.y = -1;
  scene.add(terrain);
}

function buildCastle() {
  const castleGroup = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, flatShading: true });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7, flatShading: true });

  // Main Keep Tower
  const towerGeo = new THREE.CylinderGeometry(3.5, 4, 14, 8);
  const tower = new THREE.Mesh(towerGeo, stoneMat);
  tower.position.set(16, 6, -14);
  tower.castShadow = true;
  tower.receiveShadow = true;
  castleGroup.add(tower);

  const roofGeo = new THREE.ConeGeometry(4.5, 6, 8);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(16, 16, -14);
  castleGroup.add(roof);

  // Left Gatehouse
  const gateGeo = new THREE.BoxGeometry(6, 8, 4);
  const gate = new THREE.Mesh(gateGeo, stoneMat);
  gate.position.set(8, 3, -14);
  castleGroup.add(gate);

  scene.add(castleGroup);
}

function buildSwampPond() {
  const pondGeo = new THREE.CircleGeometry(7, 24);
  pondGeo.rotateX(-Math.PI / 2);
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x064e3b,
    roughness: 0.1,
    metalness: 0.8,
    transparent: true,
    opacity: 0.85
  });
  const pond = new THREE.Mesh(pondGeo, pondMat);
  pond.position.set(-8, -0.4, 4);
  scene.add(pond);
}

function buildCubePetHero() {
  petHero = new THREE.Group();

  // Body cube
  const bodyGeo = new THREE.BoxGeometry(2.4, 2.4, 2.4);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x10b981, // Emerald green hero
    roughness: 0.4,
    metalness: 0.1
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  body.position.y = 1.2;
  petHero.add(body);

  // Cute Cube Eyes
  const eyeGeo = new THREE.BoxGeometry(0.3, 0.4, 0.1);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
  eyeLeft.position.set(-0.6, 1.5, 1.25);
  const eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
  eyeRight.position.set(0.6, 1.5, 1.25);
  petHero.add(eyeLeft);
  petHero.add(eyeRight);

  // Tiny Ears
  const earGeo = new THREE.ConeGeometry(0.4, 0.7, 4);
  const earMat = new THREE.MeshStandardMaterial({ color: 0x059669 });
  const earLeft = new THREE.Mesh(earGeo, earMat);
  earLeft.position.set(-0.9, 2.6, 0);
  const earRight = new THREE.Mesh(earGeo, earMat);
  earRight.position.set(0.9, 2.6, 0);
  petHero.add(earLeft);
  petHero.add(earRight);

  // Golden Hero Cape
  const capeGeo = new THREE.BoxGeometry(1.8, 2.2, 0.15);
  const capeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b });
  const cape = new THREE.Mesh(capeGeo, capeMat);
  cape.position.set(0, 1.0, -1.25);
  cape.rotation.x = 0.1;
  petHero.add(cape);

  petHero.position.set(0, 0, 2);
  scene.add(petHero);
}

function buildFireflies() {
  const count = 75;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 1] = 0.5 + Math.random() * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.35,
    transparent: true,
    opacity: 0.85
  });
  fireflies = new THREE.Points(geo, mat);
  scene.add(fireflies);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // Fireflies hovering animation
  if (fireflies) {
    const pos = fireflies.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i);
      y += Math.sin(time * 2 + i) * 0.01;
      pos.setY(i, y);
    }
    fireflies.geometry.attributes.position.needsUpdate = true;
    fireflies.rotation.y = time * 0.02;
  }

  // Pet Hero Idle & Celebration
  if (petHero) {
    if (isCelebrating) {
      celebrationTime += delta;
      // 360 jump-spin
      petHero.position.y = Math.sin(celebrationTime * 8) * 2.5;
      petHero.rotation.y += delta * 12;
      if (celebrationTime > 1.5) {
        isCelebrating = false;
        petHero.position.y = 0;
        petHero.rotation.y = 0;
      }
    } else {
      // Gentle breathing & floating idle
      petHero.position.y = Math.sin(time * 3) * 0.15;
      petHero.rotation.y = Math.sin(time * 1.5) * 0.1;
    }
  }

  renderer.render(scene, camera);
}

function triggerPetCelebration() {
  isCelebrating = true;
  celebrationTime = 0;
}

function triggerPetHeadshake() {
  if (!petHero) return;
  let shakes = 0;
  const interval = setInterval(() => {
    petHero.rotation.y = Math.sin(shakes * 2) * 0.3;
    shakes++;
    if (shakes > 6) {
      clearInterval(interval);
      petHero.rotation.y = 0;
    }
  }, 50);
}
