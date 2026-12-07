import * as THREE from 'three';
import { createWickerTexture } from './textures.js';

function createTubeBetween(p1, p2, radius, material, radialSegments = 12) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  if (len < 0.0001) return new THREE.Group();
  const geom = new THREE.CylinderGeometry(radius, radius, len, radialSegments);
  const mesh = new THREE.Mesh(geom, material);
  mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createCurvedTube(points, radius, material, tubularSegments = 24, radialSegments = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geom = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Creates a real curved sheet-metal bicycle mudguard fender hugging the wheel arc
 * in the YZ plane (wheel rolls along +Z, axle along X).
 */
function createMudguard(radius, width, startAngle, arcAngle, material) {
  const segs = 28;
  const crossSegs = 6;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const theta = startAngle + u * arcAngle; // 0 = +Y top, +PI/2 = +Z front, -PI/2 = -Z back
    const cy = Math.cos(theta) * radius;
    const cz = Math.sin(theta) * radius;

    for (let j = 0; j <= crossSegs; j++) {
      const v = j / crossSegs;
      const phi = (v - 0.5) * Math.PI * 0.72; // slight dome cross-section
      const x = Math.sin(phi) * (width * 0.5);
      const dome = (Math.cos(phi) - 1) * 0.022;
      const y = cy + Math.cos(theta) * dome;
      const z = cz + Math.sin(theta) * dome;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const row = crossSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < crossSegs; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + (j + 1);
      const d = i * row + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();

  const mat = material.clone();
  mat.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createWheel(radius, materials) {
  const wheel = new THREE.Group();

  // Outer rubber tire: outer radius = radius, tube radius = 0.044
  const tubeR = 0.044;
  const tireMajorR = radius - tubeR;
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(tireMajorR, tubeR, 16, 48),
    materials.tire
  );
  tire.rotation.y = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheel.add(tire);

  // Classic vintage cream whitewall trim on both sides
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(
      new THREE.TorusGeometry(tireMajorR - 0.01, 0.011, 10, 42),
      materials.whitewall
    );
    wall.rotation.y = Math.PI / 2;
    wall.position.x = side * 0.034;
    wheel.add(wall);
  }

  // Polished alloy rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(tireMajorR - 0.042, 0.014, 10, 42),
    materials.chrome
  );
  rim.rotation.y = Math.PI / 2;
  wheel.add(rim);

  // Hub + axle nuts
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.115, 14),
    materials.chrome
  );
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  const axleCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.16, 10),
    materials.brass
  );
  axleCap.rotation.z = Math.PI / 2;
  wheel.add(axleCap);

  // 18 alternating crossed chrome spokes
  const spokeCount = 18;
  const spokeLen = tireMajorR - 0.05;
  const spokeGeom = new THREE.CylinderGeometry(0.003, 0.003, spokeLen, 5);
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
    spoke.rotation.z = side > 0 ? 0.055 : -0.055;
    wheel.add(spoke);
  }

  // Orange spoke reflector
  const reflector = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.06, 0.026),
    materials.reflector
  );
  reflector.position.set(0, tireMajorR - 0.11, 0);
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

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), bodyMat);
  body.scale.set(0.55, 0.85, 2.2);
  fish.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.072, 4), bellyMat);
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(0.35, 1, 1);
  tail.position.z = -0.11;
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
    frameAccent: new THREE.MeshPhysicalMaterial({
      color: 0x0e747c,
      metalness: 0.45,
      roughness: 0.26,
      clearcoat: 0.9,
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
      roughness: 0.52,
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

  // =========================================================================
  // EXACT BIKE GEOMETRY COORDINATES (+Z forward, +Y up, +X left, ground Y=0)
  // =========================================================================
  const R = 0.40;
  const pRearAxle = new THREE.Vector3(0, R, -0.68);
  const pFrontAxle = new THREE.Vector3(0, R, 0.72);
  const pBottomBracket = new THREE.Vector3(0, 0.34, -0.14);
  const pSeatTop = new THREE.Vector3(0, 0.84, -0.34);
  const pHeadBot = new THREE.Vector3(0, 0.84, 0.565);
  const pHeadTop = new THREE.Vector3(0, 1.06, 0.485);

  // Seat tube & Head tube
  root.add(createTubeBetween(pBottomBracket, pSeatTop, 0.022, materials.frame));
  root.add(createTubeBetween(pHeadBot, pHeadTop, 0.027, materials.frame));

  // Graceful curved cruiser top tube (twin classic beach cruiser sweep!)
  root.add(
    createCurvedTube(
      [
        new THREE.Vector3(0, 1.02, 0.50),
        new THREE.Vector3(0, 0.96, 0.16),
        new THREE.Vector3(0, 0.86, -0.14),
        new THREE.Vector3(0, 0.81, -0.33),
      ],
      0.019,
      materials.frame
    )
  );
  // Secondary curved cantilever bar
  root.add(
    createCurvedTube(
      [
        new THREE.Vector3(0, 0.93, 0.53),
        new THREE.Vector3(0, 0.80, 0.16),
        new THREE.Vector3(0, 0.67, -0.27),
      ],
      0.013,
      materials.frame
    )
  );
  // Swept down tube
  root.add(
    createCurvedTube(
      [
        new THREE.Vector3(0, 0.86, 0.555),
        new THREE.Vector3(0, 0.58, 0.25),
        new THREE.Vector3(0, 0.36, -0.06),
        pBottomBracket.clone(),
      ],
      0.023,
      materials.frame
    )
  );

  // Brass lug collars at key junctions
  for (const pt of [pSeatTop, pHeadTop, pHeadBot, pBottomBracket]) {
    const lug = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), materials.brass);
    lug.position.copy(pt);
    root.add(lug);
  }

  // Rear stays (clear of the 0.044m half-width tire with 2.8cm margin)
  for (const side of [-1, 1]) {
    const axleSide = new THREE.Vector3(side * 0.072, R, -0.68);
    const bbSide = new THREE.Vector3(side * 0.042, 0.34, -0.14);
    const seatSide = new THREE.Vector3(side * 0.026, 0.80, -0.325);
    root.add(createTubeBetween(bbSide, axleSide, 0.013, materials.frame));
    root.add(createTubeBetween(seatSide, axleSide, 0.012, materials.frame));
  }

  // Rear curved sheet-metal mudguard fender + chrome fender stays
  const rearFender = createMudguard(R + 0.024, 0.108, -Math.PI * 0.62, Math.PI * 0.82, materials.frame);
  rearFender.position.copy(pRearAxle);
  root.add(rearFender);

  for (const side of [-1, 1]) {
    root.add(
      createTubeBetween(
        new THREE.Vector3(side * 0.072, R, -0.68),
        new THREE.Vector3(side * 0.052, R - 0.10, -0.68 - 0.405),
        0.0045,
        materials.chrome,
        6
      )
    );
  }

  // Rear red tail light mounted flush on the rear fender
  const tailLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xff2233,
      emissive: 0xff1122,
      emissiveIntensity: 1.5,
    })
  );
  tailLight.position.set(0, R + 0.16, -0.68 - 0.405);
  root.add(tailLight);

  // Vintage rear luggage rack behind saddle (classic coastal cruiser touch!)
  const rackY = 0.86;
  root.add(createTubeBetween(new THREE.Vector3(-0.07, rackY, -0.42), new THREE.Vector3(-0.07, rackY, -0.96), 0.007, materials.chrome, 6));
  root.add(createTubeBetween(new THREE.Vector3(0.07, rackY, -0.42), new THREE.Vector3(0.07, rackY, -0.96), 0.007, materials.chrome, 6));
  for (const rz of [-0.52, -0.72, -0.92]) {
    root.add(createTubeBetween(new THREE.Vector3(-0.07, rackY, rz), new THREE.Vector3(0.07, rackY, rz), 0.006, materials.chrome, 6));
  }
  for (const side of [-1, 1]) {
    root.add(createTubeBetween(new THREE.Vector3(side * 0.07, rackY, -0.90), new THREE.Vector3(side * 0.072, R, -0.68), 0.006, materials.chrome, 6));
    root.add(createTubeBetween(new THREE.Vector3(side * 0.07, rackY, -0.44), new THREE.Vector3(side * 0.025, 0.80, -0.325), 0.006, materials.chrome, 6));
  }

  // Seat post & sprung vintage leather saddle
  root.add(createTubeBetween(pSeatTop, new THREE.Vector3(0, 0.95, -0.38), 0.016, materials.chrome));
  const saddleGroup = new THREE.Group();
  saddleGroup.position.set(0, 0.96, -0.38);
  const saddleBase = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), materials.leather);
  saddleBase.scale.set(0.95, 0.30, 1.32);
  saddleBase.castShadow = true;
  saddleGroup.add(saddleBase);
  for (const s of [-0.055, 0.055]) {
    const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.055, 10), materials.brass);
    spring.position.set(s, -0.04, -0.075);
    saddleGroup.add(spring);
  }
  root.add(saddleGroup);

  // Rear wheel
  const rearWheel = createWheel(R, materials);
  rearWheel.position.copy(pRearAxle);
  root.add(rearWheel);

  // Rear sprocket
  const rearSprocket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.012, 18),
    materials.chrome
  );
  rearSprocket.rotation.z = Math.PI / 2;
  rearSprocket.position.set(-0.055, R, -0.68);
  root.add(rearSprocket);

  // =========================================================================
  // DRIVETRAIN: BOTTOM BRACKET, CHAIN GUARD, FLUSH CRANKS & LEVEL PEDALS
  // =========================================================================
  const bbShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.135, 14),
    materials.darkMetal
  );
  bbShell.rotation.z = Math.PI / 2;
  bbShell.position.copy(pBottomBracket);
  root.add(bbShell);

  // Classic coastal cruiser chain guard on right (-X) side
  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.14, 0.455);
  guardShape.quadraticCurveTo(-0.04, 0.455, -0.02, 0.34);
  guardShape.quadraticCurveTo(-0.04, 0.25, -0.14, 0.25);
  guardShape.lineTo(-0.68, 0.365);
  guardShape.quadraticCurveTo(-0.74, 0.40, -0.68, 0.455);
  guardShape.closePath();
  const guardGeom = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 2,
  });
  // Map shape X->Z, shape Y->Y, depth->X
  guardGeom.rotateY(-Math.PI / 2);
  const chainGuard = new THREE.Mesh(guardGeom, materials.frameAccent);
  chainGuard.position.set(-0.064, 0, 0);
  chainGuard.castShadow = true;
  root.add(chainGuard);

  // Chain runs
  root.add(
    createTubeBetween(
      new THREE.Vector3(-0.055, 0.435, -0.14),
      new THREE.Vector3(-0.055, 0.45, -0.68),
      0.0065,
      materials.darkMetal,
      6
    )
  );
  root.add(
    createTubeBetween(
      new THREE.Vector3(-0.055, 0.245, -0.14),
      new THREE.Vector3(-0.055, 0.35, -0.68),
      0.0065,
      materials.darkMetal,
      6
    )
  );

  const crankGroup = new THREE.Group();
  crankGroup.position.copy(pBottomBracket);
  root.add(crankGroup);

  const chainring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.10, 0.012, 26),
    materials.brass
  );
  chainring.rotation.z = Math.PI / 2;
  chainring.position.x = -0.056;
  crankGroup.add(chainring);

  // Flush crank arms + seamlessly attached pedals
  const crankLen = 0.16;
  const armX = 0.088;
  const pedalCenterX = 0.152;
  const pedalGeom = new THREE.BoxGeometry(0.105, 0.024, 0.088);

  function buildCrankSide(side) {
    const dirY = side > 0 ? 1 : -1;
    // Short stub from BB spindle out to crank arm plane
    crankGroup.add(
      createTubeBetween(
        new THREE.Vector3(side * 0.062, 0, 0),
        new THREE.Vector3(side * armX, 0, 0),
        0.014,
        materials.chrome,
        10
      )
    );
    // Main radial crank arm straight along Y at x = side * armX
    crankGroup.add(
      createTubeBetween(
        new THREE.Vector3(side * armX, 0, 0),
        new THREE.Vector3(side * armX, dirY * crankLen, 0),
        0.013,
        materials.chrome,
        10
      )
    );
    // Rounded crank boss at pedal end
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), materials.chrome);
    boss.position.set(side * armX, dirY * crankLen, 0);
    crankGroup.add(boss);

    const pedal = new THREE.Group();
    pedal.position.set(side * pedalCenterX, dirY * crankLen, 0);

    const pedalMesh = new THREE.Mesh(pedalGeom, materials.darkMetal);
    pedalMesh.castShadow = true;
    pedal.add(pedalMesh);

    // Pedal spindle connecting flush from crank boss (armX) into pedal center
    const spindleLen = Math.abs(pedalCenterX - armX) + 0.02;
    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, spindleLen, 8),
      materials.chrome
    );
    spindle.rotation.z = Math.PI / 2;
    spindle.position.x = -side * (spindleLen * 0.5 - 0.01);
    pedal.add(spindle);

    const anchor = new THREE.Object3D();
    anchor.position.set(0, 0.018, 0);
    pedal.add(anchor);

    crankGroup.add(pedal);
    return { pedal, anchor };
  }

  const { pedal: leftPedal, anchor: leftPedalAnchor } = buildCrankSide(1);
  const { pedal: rightPedal, anchor: rightPedalAnchor } = buildCrankSide(-1);

  // =========================================================================
  // STEERABLE FRONT ASSEMBLY (Using exact bike-space -> steerPivot conversion!)
  // =========================================================================
  const headAxis = new THREE.Vector3().subVectors(pHeadTop, pHeadBot).normalize();
  const steerPivot = new THREE.Group();
  steerPivot.position.copy(pHeadBot);
  steerPivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), headAxis);
  root.add(steerPivot);

  const steerTurn = new THREE.Group();
  steerPivot.add(steerTurn);

  steerPivot.updateMatrixWorld(true);
  const toSteerLocal = (v) => steerPivot.worldToLocal(v.clone());
  const invSteerQuat = steerPivot.quaternion.clone().invert();

  // Front fork crown & smoothly curved blades clearing the front tire cleanly
  const forkCrown = toSteerLocal(new THREE.Vector3(0, 0.835, 0.57));
  for (const side of [-1, 1]) {
    const pShoulder = toSteerLocal(new THREE.Vector3(side * 0.072, 0.815, 0.585));
    const pMid = toSteerLocal(new THREE.Vector3(side * 0.074, 0.60, 0.64));
    const pDropout = toSteerLocal(new THREE.Vector3(side * 0.074, R, 0.72));
    steerTurn.add(createTubeBetween(forkCrown, pShoulder, 0.018, materials.frame));
    steerTurn.add(createCurvedTube([pShoulder, pMid, pDropout], 0.014, materials.frame, 16, 10));
  }

  // Front wheel centered at exact bike-space (0, R, 0.72)
  const frontWheel = createWheel(R, materials);
  frontWheel.position.copy(toSteerLocal(pFrontAxle));
  frontWheel.quaternion.copy(invSteerQuat);
  steerTurn.add(frontWheel);

  // Front curved sheet-metal mudguard fender + chrome fender stays
  const frontFenderGroup = new THREE.Group();
  frontFenderGroup.position.copy(toSteerLocal(pFrontAxle));
  frontFenderGroup.quaternion.copy(invSteerQuat);
  const frontFender = createMudguard(R + 0.024, 0.108, -Math.PI * 0.34, Math.PI * 0.62, materials.frame);
  frontFenderGroup.add(frontFender);
  steerTurn.add(frontFenderGroup);

  for (const side of [-1, 1]) {
    steerTurn.add(
      createTubeBetween(
        toSteerLocal(new THREE.Vector3(side * 0.074, R, 0.72)),
        toSteerLocal(new THREE.Vector3(side * 0.052, R + 0.18, 0.72 - 0.38)),
        0.0045,
        materials.chrome,
        6
      )
    );
  }

  // High Cruiser Stem & Swept-Back Ergonomic Handlebars
  const pStemBase = toSteerLocal(new THREE.Vector3(0, 1.04, 0.49));
  const pStemTop = toSteerLocal(new THREE.Vector3(0, 1.24, 0.42));
  const pStemClamp = toSteerLocal(new THREE.Vector3(0, 1.255, 0.465));
  steerTurn.add(createTubeBetween(pStemBase, pStemTop, 0.017, materials.chrome));
  steerTurn.add(createTubeBetween(pStemTop, pStemClamp, 0.018, materials.chrome));

  const clampCap = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), materials.brass);
  clampCap.position.copy(pStemClamp);
  steerTurn.add(clampCap);

  // Swept-back cruiser bar points defined in exact bike space (Y ≈ 1.25..1.29, Z ≈ 0.16..0.465)
  const barWorldPts = [
    new THREE.Vector3(-0.36, 1.235, 0.155),
    new THREE.Vector3(-0.33, 1.265, 0.285),
    new THREE.Vector3(-0.23, 1.29, 0.405),
    new THREE.Vector3(-0.10, 1.265, 0.465),
    new THREE.Vector3(0.0, 1.255, 0.465),
    new THREE.Vector3(0.10, 1.265, 0.465),
    new THREE.Vector3(0.23, 1.29, 0.405),
    new THREE.Vector3(0.33, 1.265, 0.285),
    new THREE.Vector3(0.36, 1.235, 0.155),
  ];
  steerTurn.add(
    createCurvedTube(
      barWorldPts.map(toSteerLocal),
      0.014,
      materials.chrome,
      36,
      10
    )
  );

  // Leather grips + exact Grip Anchors for Pelican 2-Bone Wing IK!
  const leftGripAnchor = new THREE.Object3D();
  const rightGripAnchor = new THREE.Object3D();
  for (const side of [-1, 1]) {
    const gStart = toSteerLocal(new THREE.Vector3(side * 0.32, 1.268, 0.295));
    const gEnd = toSteerLocal(new THREE.Vector3(side * 0.362, 1.232, 0.148));
    steerTurn.add(createTubeBetween(gStart, gEnd, 0.022, materials.leather, 12));

    // Brass bar-end plug
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), materials.brass);
    cap.position.copy(gEnd);
    steerTurn.add(cap);

    const anchorWorld = new THREE.Vector3(side * 0.34, 1.252, 0.225);
    if (side > 0) {
      leftGripAnchor.position.copy(toSteerLocal(anchorWorld));
      steerTurn.add(leftGripAnchor);
    } else {
      rightGripAnchor.position.copy(toSteerLocal(anchorWorld));
      steerTurn.add(rightGripAnchor);
    }
  }

  // Brass Bicycle Bell mounted cleanly on left handlebar
  const bellGroup = new THREE.Group();
  bellGroup.position.copy(toSteerLocal(new THREE.Vector3(0.21, 1.312, 0.415)));
  bellGroup.quaternion.copy(invSteerQuat);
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

  // =========================================================================
  // WICKER FRONT BASKET (High & clear above front fender with real steel struts!)
  // =========================================================================
  const basketWorldCenter = new THREE.Vector3(0, 1.07, 0.72);
  const basketGroup = new THREE.Group();
  basketGroup.position.copy(toSteerLocal(basketWorldCenter));
  basketGroup.quaternion.copy(invSteerQuat);

  const basketBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.145, 0.21, 16, 1, true),
    materials.wicker
  );
  basketBody.scale.set(1.2, 1, 0.85);
  basketBody.castShadow = true;
  basketGroup.add(basketBody);

  const basketBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.016, 16),
    materials.wicker
  );
  basketBottom.position.y = -0.10;
  basketBottom.scale.set(1.2, 1, 0.85);
  basketGroup.add(basketBottom);

  const basketRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.015, 8, 24),
    materials.leather
  );
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.105;
  basketRim.scale.set(1.2, 0.85, 1);
  basketGroup.add(basketRim);

  // Basket mounting brackets (handlebar straps + lower fork struts)
  for (const side of [-1, 1]) {
    // Upper leather straps hooking onto handlebars
    steerTurn.add(
      createTubeBetween(
        toSteerLocal(new THREE.Vector3(side * 0.12, 1.265, 0.46)),
        toSteerLocal(new THREE.Vector3(side * 0.12, 1.15, 0.58)),
        0.011,
        materials.leather,
        8
      )
    );
    // Lower chrome support struts down to fork shoulders
    steerTurn.add(
      createTubeBetween(
        toSteerLocal(new THREE.Vector3(side * 0.072, 0.815, 0.585)),
        toSteerLocal(new THREE.Vector3(side * 0.11, 0.97, 0.70)),
        0.007,
        materials.chrome,
        6
      )
    );
  }

  // Wriggling fish in the basket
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
      Math.sin(angle) * rad * 0.65
    );
    f.rotation.set(-0.65 - Math.random() * 0.35, angle + 0.5, (Math.random() - 0.5) * 0.4);
    basketGroup.add(f);
    basketFish.push(f);
  };
  addBasketFish(0x88b8e6);
  addBasketFish(0x6ec6d9);
  addBasketFish(0xf3b562);

  steerTurn.add(basketGroup);

  // =========================================================================
  // VINTAGE BRASS HEADLIGHT (Cleanly mounted on bracket above front fender!)
  // =========================================================================
  const lampWorldPos = new THREE.Vector3(0, 0.885, 0.775);
  // Chrome headlight bracket from fork crown forward under the basket
  steerTurn.add(
    createTubeBetween(
      toSteerLocal(new THREE.Vector3(0, 0.84, 0.57)),
      toSteerLocal(new THREE.Vector3(0, 0.865, 0.74)),
      0.008,
      materials.chrome,
      8
    )
  );

  const headlightGroup = new THREE.Group();
  headlightGroup.position.copy(toSteerLocal(lampWorldPos));
  headlightGroup.quaternion.copy(invSteerQuat);

  const lampBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.034, 0.105, 14),
    materials.brass
  );
  lampBody.rotation.x = Math.PI / 2;
  headlightGroup.add(lampBody);

  const lampLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    materials.headlightGlow
  );
  lampLens.rotation.x = Math.PI / 2;
  lampLens.position.z = 0.048;
  headlightGroup.add(lampLens);

  // Soft volumetric headlight beam cone (subtle, no hard edge clipping!)
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const lightCone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.2, 24, 1, true), coneMat);
  lightCone.rotation.x = -Math.PI / 2 - 0.08;
  lightCone.position.set(0, -0.18, 2.15);
  headlightGroup.add(lightCone);

  const spotLight = new THREE.SpotLight(0xffe4a0, 0, 18, Math.PI / 5, 0.65, 1.4);
  spotLight.position.set(0, 0, 0.08);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0, -0.9, 5.5);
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
      coneMat.opacity = nightFactor * 0.065;
      spotLight.intensity = nightFactor * 8.5;
    },
    update(dt, elapsed, wheelAngle, crankAngle, steerAngle) {
      rearWheel.rotation.x = wheelAngle;
      frontWheel.rotation.x = wheelAngle;
      crankGroup.rotation.x = crankAngle;
      leftPedal.rotation.x = -crankAngle;
      rightPedal.rotation.x = -crankAngle;
      steerTurn.rotation.y = steerAngle;

      if (bellShake > 0.001) {
        bellShake = Math.max(0, bellShake - dt * 2.4);
        bellDome.rotation.z = Math.sin(elapsed * 55) * 0.18 * bellShake;
        bellStriker.rotation.y = Math.sin(elapsed * 45) * 0.45 * bellShake;
      } else {
        bellDome.rotation.z = 0;
        bellStriker.rotation.y = 0;
      }

      for (const f of basketFish) {
        const w = Math.sin(elapsed * 6.5 + f.userData.phase);
        f.userData.tail.rotation.y = w * 0.35;
      }
    },
  };
}
