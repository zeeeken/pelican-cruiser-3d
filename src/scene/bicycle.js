import * as THREE from 'three';
import { createWickerTexture } from './textures.js';

function createTubeBetween(p1, p2, radius, material, radialSegments = 12) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const geom = new THREE.CylinderGeometry(radius, radius, len, radialSegments);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createWheel(radius, materials) {
  const wheel = new THREE.Group();

  // Outer rubber tire
  const tireRadius = radius - 0.048;
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(tireRadius, 0.048, 16, 48),
    materials.tire
  );
  tire.rotation.y = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheel.add(tire);

  // Classic vintage cream whitewall trim (both sides)
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(
      new THREE.TorusGeometry(tireRadius - 0.012, 0.012, 10, 42),
      materials.whitewall
    );
    wall.rotation.y = Math.PI / 2;
    wall.position.x = side * 0.036;
    wheel.add(wall);
  }

  // Polished alloy rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(tireRadius - 0.046, 0.015, 10, 42),
    materials.chrome
  );
  rim.rotation.y = Math.PI / 2;
  wheel.add(rim);

  // Hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.11, 14),
    materials.chrome
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  // Spokes (18 alternating crossed spokes)
  const spokeCount = 18;
  const spokeLen = tireRadius - 0.055;
  const spokeGeom = new THREE.CylinderGeometry(0.0032, 0.0032, spokeLen, 5);
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeom, materials.chrome);
    const side = i % 2 === 0 ? 0.016 : -0.016;
    spoke.position.set(
      side,
      Math.cos(angle) * (spokeLen * 0.5),
      Math.sin(angle) * (spokeLen * 0.5)
    );
    spoke.rotation.x = angle;
    spoke.rotation.z = side > 0 ? 0.06 : -0.06;
    wheel.add(spoke);
  }

  // Orange spoke reflector (makes wheel spin super readable!)
  const reflector = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.065, 0.028),
    materials.reflector
  );
  reflector.position.set(0, tireRadius - 0.12, 0);
  wheel.add(reflector);

  return wheel;
}

function createBasketFishMesh(colorHex = 0x94b8d8) {
  const fish = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness: 0.65,
    roughness: 0.22,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xeef6ff,
    metalness: 0.4,
    roughness: 0.25,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), bodyMat);
  body.scale.set(0.55, 0.85, 2.2);
  fish.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.075, 4), bellyMat);
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(0.35, 1, 1);
  tail.position.z = -0.115;
  fish.add(tail);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), eyeMat);
    eye.position.set(s * 0.02, 0.012, 0.06);
    fish.add(eye);
  }
  fish.userData.tail = tail;
  fish.userData.phase = Math.random() * Math.PI * 2;
  return fish;
}

export function createBicycle() {
  const root = new THREE.Group();
  root.name = 'CoastalCruiserBicycle';

  const materials = {
    frame: new THREE.MeshPhysicalMaterial({
      color: 0x14919b, // Coastal vintage teal
      metalness: 0.42,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      metalness: 0.85,
      roughness: 0.24,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.16,
    }),
    tire: new THREE.MeshStandardMaterial({
      color: 0x1f242d,
      roughness: 0.86,
      metalness: 0.04,
    }),
    whitewall: new THREE.MeshStandardMaterial({
      color: 0xf4ecd8,
      roughness: 0.65,
    }),
    leather: new THREE.MeshStandardMaterial({
      color: 0x8b4513,
      roughness: 0.55,
      metalness: 0.08,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x2a313c,
      metalness: 0.72,
      roughness: 0.35,
    }),
    reflector: new THREE.MeshStandardMaterial({
      color: 0xff6b1a,
      emissive: 0xff4500,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    }),
    wicker: new THREE.MeshStandardMaterial({
      map: createWickerTexture(),
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    headlightGlow: new THREE.MeshStandardMaterial({
      color: 0xfff8dc,
      emissive: 0xffd27d,
      emissiveIntensity: 0.4,
      roughness: 0.15,
    }),
  };

  // Key frame coordinates (meters, +Z forward, +Y up, +X left)
  const R = 0.42;
  const pRearAxle = new THREE.Vector3(0, R, -0.68);
  const pBottomBracket = new THREE.Vector3(0, 0.36, -0.14);
  const pSeatTop = new THREE.Vector3(0, 0.88, -0.34);
  const pHeadBot = new THREE.Vector3(0, 0.72, 0.54);
  const pHeadTop = new THREE.Vector3(0, 0.96, 0.46);

  // Main diamond/cruiser frame
  root.add(createTubeBetween(pBottomBracket, pSeatTop, 0.022, materials.frame));
  root.add(createTubeBetween(pBottomBracket, pHeadBot, 0.024, materials.frame));
  root.add(createTubeBetween(pSeatTop, pHeadTop, 0.021, materials.frame));
  root.add(createTubeBetween(pHeadBot, pHeadTop, 0.027, materials.frame));

  // Brass lug accents at tube junctions
  for (const pt of [pSeatTop, pHeadTop, pHeadBot, pBottomBracket]) {
    const lug = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), materials.brass);
    lug.position.copy(pt);
    root.add(lug);
  }

  // Rear stays (left & right around rear tire)
  for (const side of [-1, 1]) {
    const axleSide = new THREE.Vector3(side * 0.068, R, -0.68);
    const bbSide = new THREE.Vector3(side * 0.036, 0.36, -0.14);
    const seatSide = new THREE.Vector3(side * 0.024, 0.84, -0.33);
    root.add(createTubeBetween(bbSide, axleSide, 0.013, materials.frame));
    root.add(createTubeBetween(seatSide, axleSide, 0.012, materials.frame));
  }

  // Rear curved mudguard fender
  const rearFender = new THREE.Mesh(
    new THREE.TorusGeometry(R + 0.03, 0.038, 8, 24, Math.PI * 0.92),
    materials.frame
  );
  rearFender.rotation.y = Math.PI / 2;
  rearFender.rotation.z = 0.25;
  rearFender.position.copy(pRearAxle);
  rearFender.scale.set(1, 1, 0.55);
  root.add(rearFender);

  // Rear red tail light
  const tailLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xff2233,
      emissive: 0xff1122,
      emissiveIntensity: 1.4,
    })
  );
  tailLight.position.set(0, 0.62, -1.07);
  root.add(tailLight);

  // Seat post & vintage sprung leather saddle
  root.add(createTubeBetween(pSeatTop, new THREE.Vector3(0, 0.96, -0.36), 0.016, materials.chrome));
  const saddleGroup = new THREE.Group();
  saddleGroup.position.set(0, 0.97, -0.36);
  const saddleBase = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), materials.leather);
  saddleBase.scale.set(0.88, 0.32, 1.38);
  saddleBase.castShadow = true;
  saddleGroup.add(saddleBase);
  // Saddle springs
  for (const s of [-0.05, 0.05]) {
    const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.055, 10), materials.brass);
    spring.position.set(s, -0.04, -0.07);
    saddleGroup.add(spring);
  }
  root.add(saddleGroup);

  // Rear wheel
  const rearWheel = createWheel(R, materials);
  rearWheel.position.copy(pRearAxle);
  root.add(rearWheel);

  // Rear sprocket
  const rearSprocket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.012, 18),
    materials.chrome
  );
  rearSprocket.rotation.z = Math.PI / 2;
  rearSprocket.position.set(-0.052, R, -0.68);
  root.add(rearSprocket);

  // Bottom bracket shell & Crankset
  const bbShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.13, 14),
    materials.darkMetal
  );
  bbShell.rotation.z = Math.PI / 2;
  bbShell.position.copy(pBottomBracket);
  root.add(bbShell);

  const crankGroup = new THREE.Group();
  crankGroup.position.copy(pBottomBracket);
  root.add(crankGroup);

  // Front chainring
  const chainring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.105, 0.012, 26),
    materials.brass
  );
  chainring.rotation.z = Math.PI / 2;
  chainring.position.x = -0.056;
  crankGroup.add(chainring);

  // Crank arms + counter-rotating pedals
  const crankLen = 0.17;
  const pedalX = 0.165;

  // Left crank (+X, starts upward +Y at theta = 0)
  const leftArm = createTubeBetween(
    new THREE.Vector3(0.07, 0, 0),
    new THREE.Vector3(0.11, crankLen, 0),
    0.013,
    materials.chrome
  );
  crankGroup.add(leftArm);

  const leftPedal = new THREE.Group();
  leftPedal.position.set(pedalX, crankLen, 0);
  const pedalGeom = new THREE.BoxGeometry(0.11, 0.024, 0.088);
  const leftPedalMesh = new THREE.Mesh(pedalGeom, materials.darkMetal);
  leftPedalMesh.castShadow = true;
  leftPedal.add(leftPedalMesh);
  const leftSpindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8),
    materials.chrome
  );
  leftSpindle.rotation.z = Math.PI / 2;
  leftSpindle.position.x = -0.045;
  leftPedal.add(leftSpindle);
  const leftPedalAnchor = new THREE.Object3D();
  leftPedalAnchor.position.set(0, 0.02, 0);
  leftPedal.add(leftPedalAnchor);
  crankGroup.add(leftPedal);

  // Right crank (-X, opposite phase -Y at theta = 0)
  const rightArm = createTubeBetween(
    new THREE.Vector3(-0.07, 0, 0),
    new THREE.Vector3(-0.11, -crankLen, 0),
    0.013,
    materials.chrome
  );
  crankGroup.add(rightArm);

  const rightPedal = new THREE.Group();
  rightPedal.position.set(-pedalX, -crankLen, 0);
  const rightPedalMesh = new THREE.Mesh(pedalGeom, materials.darkMetal);
  rightPedalMesh.castShadow = true;
  rightPedal.add(rightPedalMesh);
  const rightSpindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8),
    materials.chrome
  );
  rightSpindle.rotation.z = Math.PI / 2;
  rightSpindle.position.x = 0.045;
  rightPedal.add(rightSpindle);
  const rightPedalAnchor = new THREE.Object3D();
  rightPedalAnchor.position.set(0, 0.02, 0);
  rightPedal.add(rightPedalAnchor);
  crankGroup.add(rightPedal);

  // Chain runs (top & bottom)
  root.add(
    createTubeBetween(
      new THREE.Vector3(-0.054, 0.455, -0.14),
      new THREE.Vector3(-0.054, 0.47, -0.68),
      0.007,
      materials.darkMetal,
      6
    )
  );
  root.add(
    createTubeBetween(
      new THREE.Vector3(-0.054, 0.265, -0.14),
      new THREE.Vector3(-0.054, 0.37, -0.68),
      0.007,
      materials.darkMetal,
      6
    )
  );

  // =========================================================================
  // STEERABLE FRONT ASSEMBLY (Head tube axis)
  // =========================================================================
  const headAxis = new THREE.Vector3().subVectors(pHeadTop, pHeadBot).normalize();
  const steerPivot = new THREE.Group();
  steerPivot.position.copy(pHeadBot);
  steerPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), headAxis);
  root.add(steerPivot);

  const steerTurn = new THREE.Group();
  steerPivot.add(steerTurn);

  // Compute front axle position in steerTurn's local space so wheel touches Y = 0
  const worldFrontAxle = new THREE.Vector3(0, R, 0.72);
  steerPivot.updateMatrixWorld(true);
  const localFrontAxle = steerPivot.worldToLocal(worldFrontAxle.clone());

  // Front fork crown & blades
  const forkCrown = new THREE.Vector3(0, -0.02, 0);
  for (const side of [-1, 1]) {
    const topPt = new THREE.Vector3(side * 0.052, -0.04, 0.01);
    const botPt = new THREE.Vector3(side * 0.062, localFrontAxle.y, localFrontAxle.z);
    steerTurn.add(createTubeBetween(forkCrown, topPt, 0.016, materials.frame));
    steerTurn.add(createTubeBetween(topPt, botPt, 0.015, materials.frame));
  }

  // Front wheel mounted in steerTurn
  const frontWheel = createWheel(R, materials);
  frontWheel.position.copy(localFrontAxle);
  // Counter-rotate wheel group so its axle stays horizontal in bike space
  frontWheel.quaternion.copy(steerPivot.quaternion).invert();
  steerTurn.add(frontWheel);

  // Stem & Swept-back Cruiser Handlebars
  const stemTop = new THREE.Vector3(0, 0.44, 0);
  steerTurn.add(createTubeBetween(new THREE.Vector3(0, 0.22, 0), stemTop, 0.017, materials.chrome));

  const barCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.41, -0.22),
    new THREE.Vector3(-0.26, 0.45, -0.04),
    new THREE.Vector3(-0.1, 0.45, 0.02),
    new THREE.Vector3(0, 0.44, 0.01),
    new THREE.Vector3(0.1, 0.45, 0.02),
    new THREE.Vector3(0.26, 0.45, -0.04),
    new THREE.Vector3(0.34, 0.41, -0.22),
  ]);
  const handlebars = new THREE.Mesh(
    new THREE.TubeGeometry(barCurve, 32, 0.014, 10, false),
    materials.chrome
  );
  handlebars.castShadow = true;
  steerTurn.add(handlebars);

  // Leather grips + anchor points for pelican wing-tips
  const leftGripAnchor = new THREE.Object3D();
  const rightGripAnchor = new THREE.Object3D();
  for (const side of [-1, 1]) {
    const grip = createTubeBetween(
      new THREE.Vector3(side * 0.29, 0.435, -0.10),
      new THREE.Vector3(side * 0.35, 0.405, -0.24),
      0.021,
      materials.leather
    );
    steerTurn.add(grip);
    if (side > 0) {
      leftGripAnchor.position.set(0.33, 0.42, -0.18);
      steerTurn.add(leftGripAnchor);
    } else {
      rightGripAnchor.position.set(-0.33, 0.42, -0.18);
      steerTurn.add(rightGripAnchor);
    }
  }

  // Brass Bicycle Bell on left handlebar
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0.21, 0.47, -0.01);
  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    materials.brass
  );
  bellGroup.add(bellDome);
  const bellStriker = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.01, 0.042),
    materials.chrome
  );
  bellStriker.position.set(0.026, 0.005, -0.01);
  bellGroup.add(bellStriker);
  steerTurn.add(bellGroup);

  // Wicker Front Basket (mounted forward of stem)
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 0.22, 0.22);
  basketGroup.quaternion.copy(steerPivot.quaternion).invert();
  const basketBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.21, 14, 1, true),
    materials.wicker
  );
  basketBody.scale.set(1.22, 1, 0.88);
  basketBody.castShadow = true;
  basketGroup.add(basketBody);

  const basketBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.016, 14),
    materials.wicker
  );
  basketBottom.position.y = -0.1;
  basketBottom.scale.set(1.22, 1, 0.88);
  basketGroup.add(basketBottom);

  const basketRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.015, 8, 24),
    materials.leather
  );
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.105;
  basketRim.scale.set(1.22, 0.88, 1);
  basketGroup.add(basketRim);

  // Initial wriggling fish in the basket
  const basketFish = [];
  const addBasketFish = (colorHex) => {
    if (basketFish.length >= 12) return;
    const f = createBasketFishMesh(colorHex);
    const idx = basketFish.length;
    const angle = idx * 2.1;
    const rad = 0.04 + (idx % 3) * 0.032;
    f.position.set(
      Math.cos(angle) * rad * 1.1,
      0.06 + Math.min(idx * 0.012, 0.08),
      Math.sin(angle) * rad * 0.7
    );
    f.rotation.set(-0.65 - Math.random() * 0.35, angle + 0.5, (Math.random() - 0.5) * 0.4);
    basketGroup.add(f);
    basketFish.push(f);
  };
  addBasketFish(0x88b8e6);
  addBasketFish(0x6ec6d9);
  addBasketFish(0xf3b562);

  steerTurn.add(basketGroup);

  // Vintage Brass Headlight with night-time volumetric cone & SpotLight
  const headlightGroup = new THREE.Group();
  headlightGroup.position.set(0, 0.02, 0.25);
  headlightGroup.quaternion.copy(steerPivot.quaternion).invert();

  const lampBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.036, 0.11, 14),
    materials.brass
  );
  lampBody.rotation.x = Math.PI / 2;
  headlightGroup.add(lampBody);

  const lampLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    materials.headlightGlow
  );
  lampLens.rotation.x = Math.PI / 2;
  lampLens.position.z = 0.05;
  headlightGroup.add(lampLens);

  // Volumetric headlight cone
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const lightCone = new THREE.Mesh(new THREE.ConeGeometry(0.85, 4.6, 24, 1, true), coneMat);
  lightCone.rotation.x = -Math.PI / 2 - 0.06;
  lightCone.position.set(0, -0.14, 2.35);
  headlightGroup.add(lightCone);

  const spotLight = new THREE.SpotLight(0xffe4a0, 0, 18, Math.PI / 5, 0.6, 1.4);
  spotLight.position.set(0, 0, 0.08);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, -1.0, 6.0);
  headlightGroup.add(spotTarget);
  spotLight.target = spotTarget;
  headlightGroup.add(spotLight);

  steerTurn.add(headlightGroup);

  let bellShake = 0;

  return {
    root,
    rearWheel,
    frontWheel,
    crankGroup,
    leftPedal,
    rightPedal,
    leftPedalAnchor,
    rightPedalAnchor,
    leftGripAnchor,
    rightGripAnchor,
    steerTurn,
    addBasketFish,
    ringBell() {
      bellShake = 1.0;
    },
    setHeadlightIntensity(nightFactor) {
      materials.headlightGlow.emissiveIntensity = 0.35 + nightFactor * 2.8;
      coneMat.opacity = nightFactor * 0.085;
      spotLight.intensity = nightFactor * 8.5;
    },
    update(dt, elapsed, wheelAngle, crankAngle, steerAngle) {
      rearWheel.rotation.x = wheelAngle;
      frontWheel.rotation.x = wheelAngle;
      crankGroup.rotation.x = crankAngle;
      // Keep pedals level as the crank spins
      leftPedal.rotation.x = -crankAngle;
      rightPedal.rotation.x = -crankAngle;
      // Steer front fork
      steerTurn.rotation.y = steerAngle;

      // Bell ring micro-animation
      if (bellShake > 0.001) {
        bellShake = Math.max(0, bellShake - dt * 2.4);
        bellDome.rotation.z = Math.sin(elapsed * 55) * 0.18 * bellShake;
        bellStriker.rotation.y = Math.sin(elapsed * 45) * 0.45 * bellShake;
      } else {
        bellDome.rotation.z = 0;
        bellStriker.rotation.y = 0;
      }

      // Wriggle fish tails in the basket
      for (const f of basketFish) {
        const w = Math.sin(elapsed * 6.5 + f.userData.phase);
        f.userData.tail.rotation.y = w * 0.35;
      }
    },
  };
}
