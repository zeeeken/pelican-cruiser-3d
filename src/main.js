import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import './style.css';
import { createBicycle } from './scene/bicycle.js';
import { createPelican } from './scene/pelican.js';
import { createCoastalWorld } from './scene/world.js';
import { createSoundEngine } from './audio/soundEngine.js';

// =========================================================================
// RENDERER, SCENE, CAMERA & POST-PROCESSING
// =========================================================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xf5a36c, 0.0052);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 450);
camera.position.set(3.25, 2.05, 3.25);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 1.4;
controls.maxDistance = 18;
controls.target.set(0, 1.12, 0.05);

// Post-processing with subtle golden Bloom
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.34,
  0.65,
  0.84
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// =========================================================================
// BUILD WORLD, BICYCLE & PELICAN RIG
// =========================================================================
const world = createCoastalWorld(scene);
const sound = createSoundEngine();

const riderRig = new THREE.Group();
scene.add(riderRig);

const bike = createBicycle();
const pelican = createPelican();
riderRig.add(bike.root);
riderRig.add(pelican.root);

// =========================================================================
// INTERACTIVE STATE & PHYSICS
// =========================================================================
const state = {
  camMode: 'orbit',
  autoCruise: true,
  timeOfDay: 17.65,
  speedMult: 1.0,
  windStrength: 1.0,
  fishCaught: 0,

  riderX: 0,
  riderY: 0,
  riderVy: 0,
  steerAngle: 0,
  wheelAngle: 0,
  crankAngle: 0,
  forwardSpeed: 6.2,
  boostTimer: 0,
  dustTimer: 0,
};

const keys = new Set();

function showToast(msg) {
  const feed = document.getElementById('toast-feed');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  feed.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function triggerHop() {
  if (state.riderY <= 0.02) {
    state.riderVy = 5.4;
    pelican.triggerHopFlap();
    sound.playWhoosh(false);
  }
}

function triggerBoost() {
  state.boostTimer = 2.6;
  pelican.triggerHopFlap();
  sound.playWhoosh(true);
  showToast('🔥 鹈鹕涡轮冲刺！');
}

function triggerBell() {
  bike.ringBell();
  sound.playBell();
  showToast('🔔 叮铃铃！海岸请让道~');
}

function triggerHonk() {
  pelican.triggerHonk();
  sound.playHonk();
  showToast('📣 嘎——！大喉囊充气中');
}

function triggerFishWave() {
  world.spawnJumpingFish(4, 11);
  showToast('🐟 一群飞鱼跃出海面！快接住它们');
}

function updateTimeOfDay(hour) {
  state.timeOfDay = hour;
  const nightFactor = world.setTimeOfDay(hour);
  bike.setHeadlightIntensity(nightFactor);
  bloomPass.strength = THREE.MathUtils.lerp(0.32, 0.62, nightFactor);

  const hh = Math.floor(hour).toString().padStart(2, '0');
  const mm = Math.floor((hour % 1) * 60).toString().padStart(2, '0');
  document.getElementById('val-time').textContent = `${hh}:${mm}`;
}

// =========================================================================
// WIRE UP UI CONTROLS & KEYBOARD
// =========================================================================
const panel = document.getElementById('studio-panel');
const btnPanelToggle = document.getElementById('btn-panel-toggle');
const btnPanelClose = document.getElementById('btn-panel-close');
const btnAudio = document.getElementById('btn-audio');
const audioIcon = document.getElementById('audio-icon');
const sliderTime = document.getElementById('slider-time');
const sliderSpeed = document.getElementById('slider-speed');
const sliderWind = document.getElementById('slider-wind');
const toggleAuto = document.getElementById('toggle-auto');

// Start panel collapsed on small screens so the 3D scene breathes
if (window.innerWidth < 960) {
  panel.classList.add('collapsed');
}

btnPanelToggle.addEventListener('click', () => {
  panel.classList.toggle('collapsed');
});
btnPanelClose.addEventListener('click', () => {
  panel.classList.add('collapsed');
});

btnAudio.addEventListener('click', () => {
  const on = sound.toggle();
  audioIcon.textContent = on ? '🔊' : '🔇';
  btnAudio.classList.toggle('active', on);
  if (on) {
    sound.playBell();
    showToast('🔊 已开启海浪与互动音效');
  }
});

// Camera mode chips
document.querySelectorAll('#camera-chips .chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#camera-chips .chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.camMode = btn.dataset.cam;
    controls.enabled = state.camMode === 'orbit';
  });
});

// Time of day slider & presets
sliderTime.addEventListener('input', (e) => {
  updateTimeOfDay(parseFloat(e.target.value));
  document.querySelectorAll('[data-time]').forEach((b) => b.classList.remove('active'));
});

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-time]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const t = parseFloat(btn.dataset.time);
    sliderTime.value = t;
    updateTimeOfDay(t);
  });
});

sliderSpeed.addEventListener('input', (e) => {
  state.speedMult = parseFloat(e.target.value);
  document.getElementById('val-speed').textContent = `${state.speedMult.toFixed(1)}x`;
});

sliderWind.addEventListener('input', (e) => {
  state.windStrength = parseFloat(e.target.value);
  document.getElementById('val-wind').textContent = `${state.windStrength.toFixed(1)}x`;
});

toggleAuto.addEventListener('change', (e) => {
  state.autoCruise = e.target.checked;
});

// Action buttons (both studio panel & bottom quick bar)
for (const id of ['act-hop', 'q-hop']) document.getElementById(id).addEventListener('click', triggerHop);
for (const id of ['act-boost', 'q-boost']) document.getElementById(id).addEventListener('click', triggerBoost);
for (const id of ['act-bell', 'q-bell']) document.getElementById(id).addEventListener('click', triggerBell);
for (const id of ['act-honk', 'q-honk']) document.getElementById(id).addEventListener('click', triggerHonk);
for (const id of ['act-fish', 'q-fish']) document.getElementById(id).addEventListener('click', triggerFishWave);

window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys.add(code);
  if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(code) && state.autoCruise) {
    state.autoCruise = false;
    toggleAuto.checked = false;
  }
  if (code === 'Space') {
    e.preventDefault();
    triggerHop();
  } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
    triggerBoost();
  } else if (code === 'KeyB') {
    triggerBell();
  } else if (code === 'KeyH') {
    triggerHonk();
  } else if (code === 'KeyF') {
    triggerFishWave();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
});

// Initialize golden sunset lighting
updateTimeOfDay(state.timeOfDay);

// Hide loader smoothly once first frame is ready
requestAnimationFrame(() => {
  const loader = document.getElementById('loader');
  if (loader) loader.classList.add('hidden');
});

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
const clock = new THREE.Clock();
const _pedalLWorld = new THREE.Vector3();
const _pedalRWorld = new THREE.Vector3();
const _pedalLLocal = new THREE.Vector3();
const _pedalRLocal = new THREE.Vector3();
const _gripLWorld = new THREE.Vector3();
const _gripRWorld = new THREE.Vector3();
const _gripLLocal = new THREE.Vector3();
const _gripRLocal = new THREE.Vector3();
const _lookLocal = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _camLook = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Boost decay
  state.boostTimer = Math.max(0, state.boostTimer - dt);
  const isBoosting = state.boostTimer > 0;

  // Speed control
  let targetSpeed = 6.2 * state.speedMult;
  if (keys.has('KeyW') || keys.has('ArrowUp')) targetSpeed *= 1.45;
  if (keys.has('KeyS') || keys.has('ArrowDown')) targetSpeed *= 0.45;
  if (isBoosting) targetSpeed = Math.max(targetSpeed * 1.85, 13.5);
  state.forwardSpeed = THREE.MathUtils.lerp(state.forwardSpeed, targetSpeed, dt * 4.5);

  // Steering (manual or smooth auto-cruise weave)
  let steerInput = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) steerInput += 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) steerInput -= 1;

  if (state.autoCruise && steerInput === 0) {
    // Gentle scenic weave along the boardwalk
    const targetX = Math.sin(elapsed * 0.52) * 1.15;
    steerInput = THREE.MathUtils.clamp((targetX - state.riderX) * 1.4, -0.7, 0.7);
  }

  state.steerAngle = THREE.MathUtils.lerp(state.steerAngle, steerInput * 0.36, dt * 7);
  state.riderX = THREE.MathUtils.clamp(
    state.riderX + state.steerAngle * state.forwardSpeed * dt * 0.85,
    -1.85,
    1.85
  );

  // Bunny hop gravity
  if (state.riderY > 0 || state.riderVy > 0) {
    state.riderVy -= 15.5 * dt;
    state.riderY += state.riderVy * dt;
    if (state.riderY <= 0) {
      state.riderY = 0;
      state.riderVy = 0;
    }
  }
  const isAirborne = state.riderY > 0.05;

  // Apply rider transform (banking smoothly into turns + slight wheelie pitch on hop/boost!)
  riderRig.position.set(state.riderX, state.riderY, 0);
  riderRig.rotation.z = THREE.MathUtils.lerp(riderRig.rotation.z, -state.steerAngle * 0.48, dt * 8);
  riderRig.rotation.y = state.steerAngle * 0.32;
  const targetPitch = isAirborne ? -0.14 : isBoosting ? -0.05 : 0;
  riderRig.rotation.x = THREE.MathUtils.lerp(riderRig.rotation.x, targetPitch, dt * 8);

  // Wheel & Crank kinematics (wheel radius = 0.40m)
  const dWheel = (state.forwardSpeed * dt) / 0.40;
  state.wheelAngle += dWheel;
  state.crankAngle += dWheel * 0.56;

  // Update Bicycle
  bike.update(dt, elapsed, state.wheelAngle, state.crankAngle, state.steerAngle);

  // Update matrix world so pedal & handlebar grip anchors give exact 3D positions for 2-bone IK
  riderRig.updateMatrixWorld(true);
  bike.leftPedalAnchor.getWorldPosition(_pedalLWorld);
  bike.rightPedalAnchor.getWorldPosition(_pedalRWorld);
  _pedalLLocal.copy(_pedalLWorld);
  _pedalRLocal.copy(_pedalRWorld);
  riderRig.worldToLocal(_pedalLLocal);
  riderRig.worldToLocal(_pedalRLocal);

  bike.leftGripAnchor.getWorldPosition(_gripLWorld);
  bike.rightGripAnchor.getWorldPosition(_gripRWorld);
  _gripLLocal.copy(_gripLWorld);
  _gripRLocal.copy(_gripRWorld);
  riderRig.worldToLocal(_gripLLocal);
  riderRig.worldToLocal(_gripRLocal);

  // Update Coastal World & Flying Fish
  const nearestFishWorld = world.update(
    dt,
    elapsed,
    state.forwardSpeed,
    state.windStrength,
    riderRig.position,
    (isGold) => {
      state.fishCaught += isGold ? 3 : 1;
      document.getElementById('stat-fish').textContent = state.fishCaught;
      pelican.triggerGulp();
      bike.addBasketFish(isGold ? 0xffc83d : 0x7dd3fc);
      sound.playCatchChime(isGold);
      showToast(isGold ? '✨ 捕获黄金飞鱼！+3' : '🐟 喉囊接住鲜鱼！+1');
    }
  );

  let lookTargetLocal = null;
  if (nearestFishWorld) {
    _lookLocal.copy(nearestFishWorld);
    riderRig.worldToLocal(_lookLocal);
    lookTargetLocal = _lookLocal;
  }

  // Update Pelican (IK legs, wings, pouch spring, goggles, scarf)
  const speedRatio = THREE.MathUtils.clamp(state.forwardSpeed / 10, 0, 1.6);
  pelican.update(dt, elapsed, {
    crankAngle: state.crankAngle,
    steerAngle: state.steerAngle,
    speedRatio,
    windStrength: state.windStrength,
    isAirborne,
    isBoosting,
    leftPedalLocal: _pedalLLocal,
    rightPedalLocal: _pedalRLocal,
    leftGripLocal: _gripLLocal,
    rightGripLocal: _gripRLocal,
    lookTargetLocal,
  });

  // Rear tire boardwalk dust / boost sparks
  state.dustTimer -= dt;
  if (!isAirborne && state.dustTimer <= 0) {
    state.dustTimer = isBoosting ? 0.025 : 0.075;
    world.emitParticle(
      state.riderX + (Math.random() - 0.5) * 0.14,
      0.06,
      -0.95,
      (Math.random() - 0.5) * 0.6,
      0.45 + Math.random() * 0.6,
      -0.8,
      isBoosting ? 0xffa940 : 0xe7cfa0,
      isBoosting ? 0.55 : 0.42
    );
  }

  // Update telemetry HUD
  const kmh = Math.round(state.forwardSpeed * 3.1);
  document.getElementById('stat-speed').textContent = kmh;

  // Dynamic FOV punch during boost
  const targetFov = isBoosting ? 56 : 46;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 6);
    camera.updateProjectionMatrix();
  }

  // Camera Modes
  if (state.camMode === 'orbit') {
    controls.target.lerp(new THREE.Vector3(state.riderX, 1.12 + state.riderY * 0.4, 0.05), dt * 5);
    controls.update();
  } else {
    if (state.camMode === 'follow') {
      _camGoal.set(state.riderX * 0.75, 2.35 + state.riderY * 0.35, -4.35);
      _camLook.set(state.riderX, 1.25 + state.riderY * 0.3, 2.2);
    } else if (state.camMode === 'side') {
      _camGoal.set(state.riderX + 2.38, 1.52, 0.45);
      _camLook.set(state.riderX, 1.08 + state.riderY * 0.4, 0.12);
    } else if (state.camMode === 'low') {
      _camGoal.set(state.riderX + 1.85, 0.65, 1.35);
      _camLook.set(state.riderX, 0.62, -0.15);
    } else if (state.camMode === 'pov') {
      _camGoal.set(state.riderX, 1.98 + state.riderY, -0.02);
      _camLook.set(state.riderX + state.steerAngle * 2.5, 1.55 + state.riderY * 0.5, 5.5);
    }
    camera.position.lerp(_camGoal, dt * 6);
    camera.lookAt(_camLook);
  }

  composer.render();
}

animate();
