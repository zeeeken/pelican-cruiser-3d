import * as THREE from 'three';
import { createWoodPlankTexture, createSoftGlowTexture } from './textures.js';
import { createSkyMaterial, createOceanMaterial } from './shaders.js';

function createPalmTree(trunkMat, frondMat, coconutMat) {
  const tree = new THREE.Group();
  const segments = 6;
  const lean = 0.22 + Math.random() * 0.22;
  let curY = 0;
  let curX = 0;

  for (let i = 0; i < segments; i++) {
    const h = 0.85;
    const rBot = 0.2 - i * 0.02;
    const rTop = 0.18 - i * 0.02;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h + 0.06, 8), trunkMat);
    const angle = lean * (i / segments);
    seg.position.set(curX + Math.sin(angle) * (h * 0.5), curY + Math.cos(angle) * (h * 0.5), 0);
    seg.rotation.z = -angle;
    seg.castShadow = true;
    tree.add(seg);
    curX += Math.sin(angle) * h;
    curY += Math.cos(angle) * h;
  }

  const crown = new THREE.Group();
  crown.position.set(curX, curY, 0);
  tree.add(crown);

  // Coconuts
  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), coconutMat);
    nut.position.set(Math.cos(a) * 0.14, -0.06, Math.sin(a) * 0.14);
    crown.add(nut);
  }

  // Graceful arched palm fronds
  const frondCount = 7;
  for (let f = 0; f < frondCount; f++) {
    const yaw = (f / frondCount) * Math.PI * 2 + Math.random() * 0.2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = yaw;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.5, 5), frondMat);
    leaf.scale.set(1.0, 1.0, 0.14);
    leaf.rotation.x = Math.PI * 0.56;
    leaf.position.set(0, 0.12, 1.15);
    leaf.castShadow = true;
    frondPivot.add(leaf);
    crown.add(frondPivot);
  }

  tree.userData.crown = crown;
  tree.userData.phase = Math.random() * Math.PI * 2;
  return tree;
}

function createSeagull(whiteMat, tipMat) {
  const bird = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 6), whiteMat);
  body.rotation.x = Math.PI / 2;
  bird.add(body);

  const wings = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.16), whiteMat);
    w.position.x = s * 0.31;
    pivot.add(w);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.12), tipMat);
    tip.position.x = s * 0.72;
    pivot.add(tip);
    bird.add(pivot);
    wings.push({ pivot, side: s });
  }
  bird.userData.wings = wings;
  bird.userData.phase = Math.random() * Math.PI * 2;
  bird.userData.radius = 16 + Math.random() * 24;
  bird.userData.speed = 0.22 + Math.random() * 0.18;
  bird.userData.height = 7 + Math.random() * 7;
  bird.userData.centerX = -10 + Math.random() * 14;
  return bird;
}

function createJumpingFish(isGold = false) {
  const fish = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isGold ? 0xffc83d : 0x67d8f7,
    emissive: isGold ? 0xff8c00 : 0x0ea5e9,
    emissiveIntensity: isGold ? 0.55 : 0.25,
    metalness: 0.78,
    roughness: 0.16,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bodyMat);
  body.scale.set(0.45, 0.78, 2.05);
  fish.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.18, 4), bodyMat);
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(0.3, 1, 1);
  tail.position.z = -0.25;
  fish.add(tail);

  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), bodyMat);
  fin.position.set(0, 0.09, 0.0);
  fin.rotation.x = -0.5;
  fish.add(fin);

  fish.userData.tail = tail;
  fish.userData.isGold = isGold;
  return fish;
}

export function createCoastalWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // =========================================================================
  // SKY DOME & OCEAN
  // =========================================================================
  const skyMat = createSkyMaterial();
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 32, 24), skyMat);
  worldGroup.add(skyDome);

  const oceanMat = createOceanMaterial();
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(460, 460, 120, 120), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(-40, -1.25, 40);
  worldGroup.add(ocean);

  // =========================================================================
  // LIGHTING RIG (Dynamic Time-of-Day Sun + Hemisphere + Rim)
  // =========================================================================
  const sunLight = new THREE.DirectionalLight(0xffcf87, 2.6);
  sunLight.position.set(-28, 18, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 90;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xffc99e, 0x1e4d5c, 1.05);
  scene.add(hemiLight);

  // Subtle rim light to keep the pelican's white plumage luminous at any angle
  const rimLight = new THREE.DirectionalLight(0x67e8f9, 0.55);
  rimLight.position.set(14, 9, -12);
  scene.add(rimLight);

  // =========================================================================
  // ENDLESS SCROLLING WOODEN BOARDWALK & COASTAL PROPS
  // =========================================================================
  const plankTex = createWoodPlankTexture();
  const glowTex = createSoftGlowTexture();

  const deckMat = new THREE.MeshStandardMaterial({
    map: plankTex,
    roughness: 0.78,
    metalness: 0.04,
  });
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x6b4c32,
    roughness: 0.88,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xd6bc8b,
    roughness: 0.92,
  });
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xe6c896,
    roughness: 0.95,
  });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7b5638, roughness: 0.9 });
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x2f855a,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.85 });
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffa940,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const lanternMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.7,
    roughness: 0.35,
  });

  // Sandy beach strip on the right (+X) side of the boardwalk
  const beachMesh = new THREE.Mesh(new THREE.PlaneGeometry(80, 320), sandMat);
  beachMesh.rotation.x = -Math.PI / 2;
  beachMesh.rotation.z = 0;
  beachMesh.position.set(42.5, -0.78, 40);
  beachMesh.receiveShadow = true;
  worldGroup.add(beachMesh);

  // Seamless repeating boardwalk chunks
  const CHUNK_LEN = 12;
  const CHUNK_COUNT = 16;
  const TOTAL_LEN = CHUNK_LEN * CHUNK_COUNT;
  const chunks = [];
  const palmTrees = [];
  const lanternSprites = [];
  const umbrellaColors = [0xf97316, 0x06b6d4, 0xec4899, 0xeab308, 0x10b981];

  for (let i = 0; i < CHUNK_COUNT; i++) {
    const chunk = new THREE.Group();
    chunk.position.z = (i - 3) * CHUNK_LEN;

    // Main wooden boardwalk deck (width 5.4m, Y top = 0.0)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.24, CHUNK_LEN), deckMat);
    deck.position.set(0, -0.12, 0);
    deck.receiveShadow = true;
    chunk.add(deck);

    // Edge curbs
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, CHUNK_LEN), postMat);
      curb.position.set(side * 2.66, 0.05, 0);
      curb.castShadow = true;
      curb.receiveShadow = true;
      chunk.add(curb);
    }

    // Pilings & railing posts (3 per chunk)
    for (let p = 0; p < 3; p++) {
      const pz = (p - 1) * (CHUNK_LEN / 3);
      for (const side of [-1, 1]) {
        // Underwater piling
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8), postMat);
        piling.position.set(side * 2.45, -1.6, pz);
        chunk.add(piling);

        // Railing post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.05, 8), postMat);
        post.position.set(side * 2.55, 0.52, pz);
        post.castShadow = true;
        chunk.add(post);
      }

      // Cozy coastal harbor lantern on every chunk's first post (alternating sides)
      if (p === 1) {
        const lSide = i % 2 === 0 ? -1 : 1;
        const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.85, 8), lanternMetalMat);
        lampPost.position.set(lSide * 2.55, 1.85, pz);
        lampPost.castShadow = true;
        chunk.add(lampPost);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.04), lanternMetalMat);
        arm.position.set(lSide * 2.34, 2.72, pz);
        chunk.add(arm);

        const lanternHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), lanternBulbMat);
        lanternHead.position.set(lSide * 2.15, 2.6, pz);
        chunk.add(lanternHead);

        const spriteMat = new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xffb347,
          transparent: true,
          opacity: 0.25,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const halo = new THREE.Sprite(spriteMat);
        halo.scale.set(1.8, 1.8, 1);
        halo.position.copy(lanternHead.position);
        chunk.add(halo);
        lanternSprites.push(halo);
      }
    }

    // Thick nautical rope between posts
    for (const side of [-1, 1]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, CHUNK_LEN, 6), ropeMat);
      rope.rotation.x = Math.PI / 2;
      rope.position.set(side * 2.55, 0.86, 0);
      chunk.add(rope);
    }

    // Swaying palm trees on the beach side (+X)
    if (i % 2 === 0) {
      const palm = createPalmTree(trunkMat, frondMat, coconutMat);
      palm.position.set(5.4 + (i % 3) * 2.1, -0.78, (Math.random() - 0.5) * 6);
      palm.rotation.y = Math.random() * Math.PI * 2;
      const sc = 0.9 + (i % 3) * 0.16;
      palm.scale.setScalar(sc);
      chunk.add(palm);
      palmTrees.push(palm);
    }

    // Colorful beach umbrella every 3rd chunk
    if (i % 3 === 1) {
      const umb = new THREE.Group();
      umb.position.set(8.5 + (i % 2) * 3.0, -0.78, 1.5);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), postMat);
      pole.position.y = 1.25;
      umb.add(pole);
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.75, 0.65, 8),
        new THREE.MeshStandardMaterial({
          color: umbrellaColors[i % umbrellaColors.length],
          roughness: 0.7,
          side: THREE.DoubleSide,
        })
      );
      canopy.position.y = 2.45;
      canopy.castShadow = true;
      umb.add(canopy);
      umb.rotation.z = -0.14;
      chunk.add(umb);
    }

    worldGroup.add(chunk);
    chunks.push(chunk);
  }

  // =========================================================================
  // DISTANT COASTAL LANDMARKS (Lighthouse, Sailboats, Flocking Seagulls)
  // =========================================================================
  const lighthouse = new THREE.Group();
  lighthouse.position.set(-48, -1.2, 68);
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(6.5, 1),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.95 })
  );
  rock.scale.set(1.4, 0.45, 1.2);
  lighthouse.add(rock);

  const towerWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const towerRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  for (let s = 0; s < 4; s++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3 - s * 0.15, 1.45 - s * 0.15, 3.2, 14),
      s % 2 === 0 ? towerWhite : towerRed
    );
    seg.position.y = 2.6 + s * 3.2;
    lighthouse.add(seg);
  }
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.2, 12), beaconMat);
  beacon.position.y = 14.5;
  lighthouse.add(beacon);

  const beamPivot = new THREE.Group();
  beamPivot.position.y = 14.5;
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 42, 18, 1, true), beamMat);
  beamCone.rotation.z = -Math.PI / 2;
  beamCone.position.x = 21;
  beamPivot.add(beamCone);
  lighthouse.add(beamPivot);
  worldGroup.add(lighthouse);

  // Distant Sailboats bobbing on the ocean
  const sailboats = [];
  for (let b = 0; b < 3; b++) {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.65, 3.8),
      new THREE.MeshStandardMaterial({ color: b === 1 ? 0x1d4ed8 : 0xf8fafc, roughness: 0.5 })
    );
    boat.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.4, 6), postMat);
    mast.position.y = 2.2;
    boat.add(mast);
    const sail = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 3.8, 3),
      new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.8, side: THREE.DoubleSide })
    );
    sail.scale.set(0.15, 1, 1);
    sail.position.set(0, 2.4, -0.4);
    boat.add(sail);
    boat.position.set(-22 - b * 18, -0.95, 18 + b * 24);
    boat.rotation.y = 0.4 + b * 0.35;
    boat.userData.phase = b * 1.8;
    worldGroup.add(boat);
    sailboats.push(boat);
  }

  // Ambient Seagulls circling in the sky
  const gullWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const gullTip = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  const seagulls = [];
  for (let g = 0; g < 6; g++) {
    const gull = createSeagull(gullWhite, gullTip);
    worldGroup.add(gull);
    seagulls.push(gull);
  }

  // =========================================================================
  // INTERACTIVE LEAPING FLYING FISH & PARTICLE BURSTS
  // =========================================================================
  const activeFish = [];

  function spawnJumpingFish(count = 1, nearZ = 14) {
    for (let i = 0; i < count; i++) {
      const isGold = Math.random() < 0.28;
      const mesh = createJumpingFish(isGold);
      const startX = -5.5 - Math.random() * 2.0;
      const targetX = (Math.random() - 0.5) * 3.0; // lands right across the boardwalk!
      const startZ = nearZ + i * 3.2 + Math.random() * 2.5;
      mesh.position.set(startX, -1.2, startZ);
      worldGroup.add(mesh);
      activeFish.push({
        mesh,
        startX,
        targetX,
        startZ,
        progress: -i * 0.18,
        duration: 2.35 + Math.random() * 0.55,
        peakY: 2.1 + Math.random() * 1.15,
        caught: false,
        isGold,
      });
    }
  }

  // Splash & dust particle pool
  const MAX_PARTICLES = 140;
  const pPos = new Float32Array(MAX_PARTICLES * 3);
  const pCol = new Float32Array(MAX_PARTICLES * 3);
  const pData = [];
  for (let i = 0; i < MAX_PARTICLES; i++) {
    pPos[i * 3 + 1] = -999;
    pData.push({ life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0 });
  }
  const pGeom = new THREE.BufferGeometry();
  pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeom.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.22,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeom, pMat);
  worldGroup.add(particles);

  let pCursor = 0;
  function emitParticle(x, y, z, vx, vy, vz, colorHex, maxLife = 0.7) {
    const idx = pCursor % MAX_PARTICLES;
    pCursor++;
    pPos[idx * 3] = x;
    pPos[idx * 3 + 1] = y;
    pPos[idx * 3 + 2] = z;
    const c = new THREE.Color(colorHex);
    pCol[idx * 3] = c.r;
    pCol[idx * 3 + 1] = c.g;
    pCol[idx * 3 + 2] = c.b;
    pData[idx].life = maxLife;
    pData[idx].maxLife = maxLife;
    pData[idx].vx = vx;
    pData[idx].vy = vy;
    pData[idx].vz = vz;
  }

  function emitFishCatchBurst(x, y, z, isGold) {
    const col = isGold ? 0xfde047 : 0x38bdf8;
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.8;
      emitParticle(
        x,
        y,
        z,
        Math.cos(a) * spd,
        1.2 + Math.random() * 2.5,
        Math.sin(a) * spd,
        col,
        0.65 + Math.random() * 0.35
      );
    }
  }

  // =========================================================================
  // TIME OF DAY CONTROLLER (5.0 -> 23.0 hours)
  // =========================================================================
  const _zenith = new THREE.Color();
  const _horizon = new THREE.Color();
  const _sunCol = new THREE.Color();

  function setTimeOfDay(hour) {
    // Map hour to sun elevation angle
    // Sunrise ~ 6.2, Noon ~ 12.5, Sunset ~ 18.2, Night > 19.5
    const dayPhase = (hour - 6.0) / 12.5; // 0 at dawn, 0.5 at noon, 1 at sunset
    const sunElev = Math.sin(THREE.MathUtils.clamp(dayPhase, -0.2, 1.2) * Math.PI);
    const sunAzim = THREE.MathUtils.lerp(-0.9, 0.8, THREE.MathUtils.clamp(dayPhase, 0, 1));

    const sunDir = new THREE.Vector3(-0.78, Math.max(-0.25, sunElev * 0.85), sunAzim).normalize();
    sunLight.position.copy(sunDir).multiplyScalar(42);

    const nightFactor = THREE.MathUtils.smoothstep(-sunElev, -0.08, 0.25);
    const sunsetFactor = 1.0 - THREE.MathUtils.smoothstep(Math.abs(sunElev - 0.16), 0.0, 0.38);

    // Palette interpolation: Noon -> Golden Sunset -> Starry Neon Night
    const noonZenith = new THREE.Color(0x1e64b4);
    const sunsetZenith = new THREE.Color(0x1f295c);
    const nightZenith = new THREE.Color(0x050918);

    const noonHorizon = new THREE.Color(0x9be2f5);
    const sunsetHorizon = new THREE.Color(0xff8e47);
    const nightHorizon = new THREE.Color(0x111e3d);

    _zenith.copy(noonZenith).lerp(sunsetZenith, sunsetFactor).lerp(nightZenith, nightFactor);
    _horizon.copy(noonHorizon).lerp(sunsetHorizon, sunsetFactor).lerp(nightHorizon, nightFactor);
    _sunCol.setHex(0xfff7df).lerp(new THREE.Color(0xff9c4a), sunsetFactor).lerp(new THREE.Color(0x7dd3fc), nightFactor);

    skyMat.uniforms.uSunDir.value.copy(sunDir);
    skyMat.uniforms.uZenithColor.value.copy(_zenith);
    skyMat.uniforms.uHorizonColor.value.copy(_horizon);
    skyMat.uniforms.uSunColor.value.copy(_sunCol);
    skyMat.uniforms.uNightFactor.value = nightFactor;

    oceanMat.uniforms.uSunDir.value.copy(sunDir);
    oceanMat.uniforms.uSunColor.value.copy(_sunCol);
    oceanMat.uniforms.uSkyColor.value.copy(_horizon);
    oceanMat.uniforms.uNightFactor.value = nightFactor;
    oceanMat.uniforms.uDeepColor.value
      .setHex(0x07344f)
      .lerp(new THREE.Color(0x030e24), nightFactor);
    oceanMat.uniforms.uShallowColor.value
      .setHex(0x0ea5a4)
      .lerp(new THREE.Color(0x0a344c), nightFactor);

    // Update lights
    sunLight.color.copy(_sunCol);
    sunLight.intensity = THREE.MathUtils.lerp(2.7, 0.38, nightFactor);
    hemiLight.color.copy(_horizon);
    hemiLight.groundColor.setHex(0x214a5c).lerp(new THREE.Color(0x0b1528), nightFactor);
    hemiLight.intensity = THREE.MathUtils.lerp(1.15, 0.42, nightFactor);
    rimLight.intensity = THREE.MathUtils.lerp(0.45, 1.05, nightFactor);

    // Lanterns & lighthouse beam glow warmly as night falls
    const glowAmt = Math.max(sunsetFactor * 0.55, nightFactor);
    lanternBulbMat.emissiveIntensity = 0.25 + glowAmt * 2.8;
    for (const s of lanternSprites) {
      s.material.opacity = 0.1 + glowAmt * 0.72;
    }
    beamMat.opacity = 0.04 + glowAmt * 0.22;

    if (scene.fog) {
      scene.fog.color.copy(_horizon).lerp(_zenith, 0.25);
    }
    return nightFactor;
  }

  let scrollZ = 0;
  let autoFishTimer = 3.5;

  return {
    setTimeOfDay,
    spawnJumpingFish,
    emitParticle,
    emitFishCatchBurst,
    activeFish,
    update(dt, elapsed, forwardSpeed, windStrength, riderPos, onCatchFish) {
      scrollZ += forwardSpeed * dt;

      skyMat.uniforms.uTime.value = elapsed;
      oceanMat.uniforms.uTime.value = elapsed;
      oceanMat.uniforms.uScrollZ.value = scrollZ;
      oceanMat.uniforms.uWind.value = windStrength;

      // Scroll boardwalk chunks seamlessly
      for (const chunk of chunks) {
        chunk.position.z -= forwardSpeed * dt;
        if (chunk.position.z < -3 * CHUNK_LEN) {
          chunk.position.z += TOTAL_LEN;
        }
      }

      // Sway palm crowns in sea breeze
      for (const palm of palmTrees) {
        const w = Math.sin(elapsed * (1.8 + windStrength * 0.7) + palm.userData.phase);
        palm.userData.crown.rotation.z = w * 0.08 * windStrength;
        palm.userData.crown.rotation.x = Math.cos(elapsed * 1.4 + palm.userData.phase) * 0.05 * windStrength;
      }

      // Rotate lighthouse beam
      beamPivot.rotation.y = elapsed * 0.65;

      // Bob sailboats
      for (const boat of sailboats) {
        boat.position.y = -0.95 + Math.sin(elapsed * 1.5 + boat.userData.phase) * 0.16;
        boat.rotation.z = Math.sin(elapsed * 1.2 + boat.userData.phase) * 0.08;
      }

      // Circling seagulls
      for (const gull of seagulls) {
        const a = elapsed * gull.userData.speed + gull.userData.phase;
        const r = gull.userData.radius;
        gull.position.set(
          gull.userData.centerX + Math.cos(a) * r,
          gull.userData.height + Math.sin(elapsed * 1.6 + gull.userData.phase) * 0.8,
          12 + Math.sin(a) * r
        );
        gull.rotation.y = -a;
        const flap = Math.sin(elapsed * 6.5 + gull.userData.phase) * 0.42;
        for (const w of gull.userData.wings) {
          w.pivot.rotation.z = w.side * flap;
        }
      }

      // Auto-spawn occasional leaping fish for lively coastal atmosphere
      autoFishTimer -= dt;
      if (autoFishTimer <= 0 && activeFish.length < 4) {
        autoFishTimer = 4.5 + Math.random() * 3.5;
        spawnJumpingFish(1, 13 + Math.random() * 5);
      }

      // Update leaping fish arcs & check catch collision with pelican's beak/body!
      let nearestFishPos = null;
      let nearestDist = 999;

      for (let i = activeFish.length - 1; i >= 0; i--) {
        const f = activeFish[i];
        f.progress += dt / f.duration;
        f.startZ -= forwardSpeed * dt * 0.55;

        if (f.progress < 0) {
          f.mesh.visible = false;
          continue;
        }
        f.mesh.visible = true;

        if (f.progress >= 1 || f.caught) {
          worldGroup.remove(f.mesh);
          activeFish.splice(i, 1);
          continue;
        }

        const t = f.progress;
        const x = THREE.MathUtils.lerp(f.startX, f.targetX + 4.5, t);
        const y = -1.2 + Math.sin(t * Math.PI) * (f.peakY + 1.2);
        const z = f.startZ;

        const prevX = f.mesh.position.x;
        const prevY = f.mesh.position.y;
        f.mesh.position.set(x, y, z);

        // Orient fish along its leap tangent
        const vx = x - prevX;
        const vy = y - prevY;
        f.mesh.rotation.y = Math.atan2(vx, -forwardSpeed * dt * 0.55);
        f.mesh.rotation.x = -Math.atan2(vy, Math.max(0.001, Math.abs(vx)));
        f.mesh.userData.tail.rotation.y = Math.sin(elapsed * 24) * 0.45;

        // Check catch proximity to pelican
        const dx = x - riderPos.x;
        const dy = y - (riderPos.y + 1.35);
        const dz = z - (riderPos.z + 0.35);
        const dist = Math.hypot(dx, dy, dz);
        if (dist < nearestDist && z > -2) {
          nearestDist = dist;
          nearestFishPos = f.mesh.position;
        }
        if (dist < 1.55) {
          f.caught = true;
          emitFishCatchBurst(x, y, z, f.isGold);
          onCatchFish(f.isGold);
          worldGroup.remove(f.mesh);
          activeFish.splice(i, 1);
        }
      }

      // Update particle pool
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const pd = pData[i];
        if (pd.life <= 0) continue;
        pd.life -= dt;
        if (pd.life <= 0) {
          pPos[i * 3 + 1] = -999;
        } else {
          pd.vy -= 4.2 * dt;
          pPos[i * 3] += pd.vx * dt;
          pPos[i * 3 + 1] += pd.vy * dt;
          pPos[i * 3 + 2] += (pd.vz - forwardSpeed * 0.7) * dt;
        }
      }
      pGeom.attributes.position.needsUpdate = true;
      pGeom.attributes.color.needsUpdate = true;

      return nearestFishPos;
    },
  };
}
