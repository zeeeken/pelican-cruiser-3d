import * as THREE from 'three';
import { createFeatherTexture } from './textures.js';

/**
 * Builds a handcrafted, expressive 3D Pelican with:
 * - Analytical 2-Bone IK Wings whose tips physically grip & steer the bicycle handlebars
 *   during cruising, and smoothly release to spread wide & flap during hops/boosts!
 * - Analytical 2-Bone IK Legs locking webbed orange feet flat onto the rotating pedals.
 * - Sculpted curved pelican bill with integrated crimson hooked tip & seamless coral gular pouch.
 * - Smooth pear-profile plumage torso, aviator goggles, and 3D wind-simulated crimson scarf.
 */
export function createPelican() {
  const root = new THREE.Group();
  root.name = 'PelicanRider';

  const featherTex = createFeatherTexture();
  const mats = {
    plumage: new THREE.MeshStandardMaterial({
      color: 0xfefcf7,
      map: featherTex,
      roughness: 0.72,
      metalness: 0.02,
    }),
    creamBreast: new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      roughness: 0.78,
    }),
    wingTip: new THREE.MeshStandardMaterial({
      color: 0x263242, // Authentic coastal pelican charcoal primary wing tips
      roughness: 0.62,
    }),
    billUpper: new THREE.MeshStandardMaterial({
      color: 0xf4b95a,
      roughness: 0.34,
      metalness: 0.06,
    }),
    billTip: new THREE.MeshStandardMaterial({
      color: 0xe25329,
      roughness: 0.28,
    }),
    pouch: new THREE.MeshPhysicalMaterial({
      color: 0xff7f56,
      roughness: 0.38,
      metalness: 0.0,
      transmission: 0.12,
      thickness: 0.35,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xffc2a6),
    }),
    legOrange: new THREE.MeshStandardMaterial({
      color: 0xf27d29,
      roughness: 0.52,
    }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0x86c5da, roughness: 0.4 }),
    pupil: new THREE.MeshStandardMaterial({
      color: 0x0b101a,
      roughness: 0.08,
      metalness: 0.2,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      metalness: 0.85,
      roughness: 0.24,
    }),
    goggleLens: new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      roughness: 0.08,
      metalness: 0.15,
      transmission: 0.62,
      transparent: true,
      opacity: 0.82,
    }),
    scarf: new THREE.MeshStandardMaterial({
      color: 0xdc2f34,
      emissive: 0x3b080a,
      emissiveIntensity: 0.28,
      roughness: 0.82,
      side: THREE.DoubleSide,
    }),
  };

  // =========================================================================
  // UPPER BODY GROUP (seated snugly on the vintage leather saddle at Y=0.96, Z=-0.38)
  // =========================================================================
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 1.00, -0.37);
  root.add(bodyGroup);

  // Sculpted bird torso via LatheGeometry (graceful pear silhouette, not a plain ball!)
  const torsoProfile = [
    new THREE.Vector2(0.001, -0.02),
    new THREE.Vector2(0.14, 0.01),
    new THREE.Vector2(0.24, 0.11),
    new THREE.Vector2(0.265, 0.24),
    new THREE.Vector2(0.23, 0.38),
    new THREE.Vector2(0.16, 0.50),
    new THREE.Vector2(0.095, 0.56),
    new THREE.Vector2(0.001, 0.58),
  ];
  const torsoGeom = new THREE.LatheGeometry(torsoProfile, 26);
  const torso = new THREE.Mesh(torsoGeom, mats.plumage);
  torso.scale.set(0.92, 1.0, 1.18);
  torso.position.set(0, -0.01, -0.01);
  torso.rotation.x = 0.24; // leans subtly forward toward handlebars
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Warm cream chest contour
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 16), mats.creamBreast);
  breast.scale.set(0.92, 1.12, 0.85);
  breast.position.set(0, 0.27, 0.125);
  bodyGroup.add(breast);

  // Neat layered upturned tail feathers
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.13, -0.28);
  tailGroup.rotation.x = 0.32;
  for (let i = -2; i <= 2; i++) {
    const feather = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.26, 8),
      Math.abs(i) === 2 ? mats.wingTip : mats.plumage
    );
    feather.scale.set(1, 1, 0.26);
    feather.rotation.x = -Math.PI * 0.54;
    feather.rotation.z = i * 0.15;
    feather.position.set(i * 0.032, 0.01 * (2 - Math.abs(i)), -0.08);
    feather.castShadow = true;
    tailGroup.add(feather);
  }
  bodyGroup.add(tailGroup);

  // =========================================================================
  // GRACEFUL S-CURVED NECK & EXPRESSIVE HEAD
  // =========================================================================
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.42, 0.10),
    new THREE.Vector3(0, 0.58, 0.20),
    new THREE.Vector3(0, 0.74, 0.16),
    new THREE.Vector3(0, 0.88, 0.20),
  ]);
  const neckMesh = new THREE.Mesh(
    new THREE.TubeGeometry(neckCurve, 20, 0.086, 14, false),
    mats.plumage
  );
  neckMesh.castShadow = true;
  bodyGroup.add(neckMesh);

  // Head pivot
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.89, 0.21);
  bodyGroup.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), mats.plumage);
  cranium.scale.set(0.92, 0.96, 1.12);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Windswept crown crest tufts
  for (let i = 0; i < 3; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.12, 7), mats.creamBreast);
    tuft.position.set(0, 0.115 - i * 0.015, -0.055 - i * 0.042);
    tuft.rotation.x = -0.75 - i * 0.22;
    headGroup.add(tuft);
  }

  // Expressive Eyes with blinking eyelids
  const eyelids = [];
  for (const side of [-1, 1]) {
    const eyeRing = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), mats.eyeWhite);
    eyeRing.position.set(side * 0.104, 0.032, 0.062);
    headGroup.add(eyeRing);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), mats.pupil);
    pupil.position.set(side * 0.12, 0.034, 0.078);
    headGroup.add(pupil);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(side * 0.132, 0.044, 0.09);
    headGroup.add(glint);

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.038, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      mats.plumage
    );
    lid.position.copy(eyeRing.position);
    lid.rotation.x = -0.9;
    headGroup.add(lid);
    eyelids.push(lid);
  }

  // Retro Aviator Goggles perched stylishly on forehead
  const gogglesGroup = new THREE.Group();
  gogglesGroup.position.set(0, 0.10, 0.062);
  gogglesGroup.rotation.x = -0.35;
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.138, 0.014, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b2617, roughness: 0.7 })
  );
  strap.rotation.x = Math.PI / 2;
  strap.position.set(0, -0.02, -0.062);
  gogglesGroup.add(strap);

  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 10, 20), mats.brass);
    rim.position.set(side * 0.056, 0, 0.054);
    rim.rotation.y = side * 0.25;
    gogglesGroup.add(rim);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 16), mats.goggleLens);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(side * 0.056, 0, 0.054);
    lens.rotation.z = -side * 0.25;
    gogglesGroup.add(lens);
  }
  headGroup.add(gogglesGroup);

  // =========================================================================
  // SCULPTED PELICAN BILL (Broad curved upper mandible + integrated hook + seamless pouch!)
  // =========================================================================
  const upperBillGroup = new THREE.Group();
  upperBillGroup.position.set(0, 0.005, 0.095);
  headGroup.add(upperBillGroup);

  // Custom sculpted side-profile upper mandible (wide, flat-bottomed, arched bridge, curved tip)
  const billShape = new THREE.Shape();
  billShape.moveTo(0.0, 0.0);
  billShape.lineTo(0.42, 0.0);
  billShape.quadraticCurveTo(0.465, -0.004, 0.472, -0.036); // integrated downward hook!
  billShape.quadraticCurveTo(0.488, 0.005, 0.445, 0.038);
  billShape.quadraticCurveTo(0.24, 0.068, 0.0, 0.068);
  billShape.closePath();

  const upperBillGeom = new THREE.ExtrudeGeometry(billShape, {
    depth: 0.072,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 2,
    bevelSize: 0.022,
    bevelThickness: 0.022,
  });
  // Rotate so shape +X -> +Z forward, shape +Y -> +Y up, extrude centered on X=0
  upperBillGeom.translate(0, 0, -0.036);
  upperBillGeom.rotateY(-Math.PI / 2);
  // Taper width slightly toward the beak tip for sleek bird aerodynamics
  const ubPos = upperBillGeom.attributes.position;
  for (let i = 0; i < ubPos.count; i++) {
    const x = ubPos.getX(i);
    const z = ubPos.getZ(i);
    const t = THREE.MathUtils.clamp(z / 0.48, 0, 1);
    const taper = THREE.MathUtils.lerp(1.0, 0.56, t * t);
    ubPos.setX(i, x * taper);
  }
  upperBillGeom.computeVertexNormals();

  const upperBill = new THREE.Mesh(upperBillGeom, mats.billUpper);
  upperBill.castShadow = true;
  upperBillGroup.add(upperBill);

  // Subtle crimson nail cap seamlessly hugging the hooked tip
  const hookAccent = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), mats.billTip);
  hookAccent.scale.set(1.05, 1.05, 1.35);
  hookAccent.position.set(0, -0.008, 0.458);
  upperBillGroup.add(hookAccent);

  // Articulated Lower Jaw + Seamless Coral Gular Throat Pouch
  const lowerJawGroup = new THREE.Group();
  lowerJawGroup.position.set(0, 0.002, 0.09);
  headGroup.add(lowerJawGroup);

  // Sculpted lower mandible rim
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(0.0, 0.0);
  lowerShape.lineTo(0.43, 0.0);
  lowerShape.quadraticCurveTo(0.445, -0.015, 0.41, -0.024);
  lowerShape.lineTo(0.0, -0.028);
  lowerShape.closePath();

  const lowerRimGeom = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 0.062,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  lowerRimGeom.translate(0, 0, -0.031);
  lowerRimGeom.rotateY(-Math.PI / 2);
  const lrPos = lowerRimGeom.attributes.position;
  for (let i = 0; i < lrPos.count; i++) {
    const z = lrPos.getZ(i);
    const t = THREE.MathUtils.clamp(z / 0.44, 0, 1);
    lrPos.setX(i, lrPos.getX(i) * THREE.MathUtils.lerp(1.0, 0.52, t * t));
  }
  lowerRimGeom.computeVertexNormals();
  const lowerRim = new THREE.Mesh(lowerRimGeom, mats.billUpper);
  lowerJawGroup.add(lowerRim);

  // Seamless Gular Throat Pouch (blends directly from chin & neck up to the lower mandible!)
  const pouchPivot = new THREE.Group();
  pouchPivot.position.set(0, -0.008, 0.17);
  const pouchMesh = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), mats.pouch);
  pouchMesh.scale.set(0.68, 1.05, 2.08);
  pouchMesh.position.set(0, -0.068, 0.01);
  pouchMesh.castShadow = true;
  pouchPivot.add(pouchMesh);
  lowerJawGroup.add(pouchPivot);

  // =========================================================================
  // WIND-SIMULATED 3D CRIMSON KNIT SCARF
  // =========================================================================
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 12, 24), mats.scarf);
  scarfCollar.rotation.x = Math.PI / 2 + 0.16;
  scarfCollar.position.set(0, 0.48, 0.15);
  bodyGroup.add(scarfCollar);

  // Scarf knot at the back-side of the neck
  const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), mats.scarf);
  scarfKnot.position.set(0.03, 0.46, 0.04);
  bodyGroup.add(scarfKnot);

  const scarfRibbons = [];
  for (let r = 0; r < 2; r++) {
    const segs = 16;
    const len = r === 0 ? 0.64 : 0.48;
    // Slight thickness via BoxGeometry (width 0.075, thickness 0.012, length len) so it reads richly from side views!
    const geom = new THREE.BoxGeometry(0.072, 0.014, len, 1, 1, segs);
    geom.translate(0, 0, -len / 2);
    const ribbon = new THREE.Mesh(geom, mats.scarf);
    ribbon.position.set(r === 0 ? 0.055 : -0.045, 0.465 - r * 0.02, 0.06);
    ribbon.castShadow = true;
    bodyGroup.add(ribbon);
    scarfRibbons.push({
      mesh: ribbon,
      basePos: geom.attributes.position.array.slice(),
      phase: r * 1.9,
      len,
    });
  }

  // =========================================================================
  // 2-BONE ANALYTICAL IK WINGS (Physically grip handlebars & spread to soar!)
  // =========================================================================
  const W1 = 0.285; // Shoulder -> Elbow length
  const W2 = 0.295; // Elbow -> Wrist/Grip length

  function createWingRig(side) {
    // Upper Wing segment (origin at shoulder, extends along +Z from 0 to W1)
    // Smooth tapered airfoil plumage — blends organically from shoulder to elbow
    const upperGroup = new THREE.Group();
    const upperBlade = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), mats.plumage);
    upperBlade.scale.set(0.76, 1.08, (W1 + 0.06) / 0.17);
    upperBlade.position.set(0, 0, W1 * 0.48);
    upperBlade.castShadow = true;
    upperGroup.add(upperBlade);

    // Secondary feathers neatly tucked along the trailing underside of upper wing
    for (let s = 0; s < 3; s++) {
      const sec = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.14, 4, 8), mats.plumage);
      sec.rotation.x = Math.PI / 2 + 0.10;
      sec.scale.set(0.42, 1, 0.85);
      sec.position.set(side * 0.012, -0.032 - s * 0.008, 0.09 + s * 0.055);
      upperGroup.add(sec);
    }
    root.add(upperGroup);

    // Forearm Wing segment (origin at elbow, extends along +Z from 0 to W2)
    // Smooth tapered feathered forearm — zero cylindrical seams!
    const forearmGroup = new THREE.Group();
    const foreBlade = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), mats.plumage);
    foreBlade.scale.set(0.72, 1.02, (W2 + 0.05) / 0.136);
    foreBlade.position.set(0, 0, W2 * 0.48);
    foreBlade.castShadow = true;
    forearmGroup.add(foreBlade);

    // Overlapping streamlined primary flight feathers tucked flush along the forearm trailing edge
    const primaryFan = new THREE.Group();
    primaryFan.position.set(0, -0.016, W2 * 0.46);
    for (let f = 0; f < 5; f++) {
      const t = f / 4;
      const fLen = 0.20 + (1 - t) * 0.07;
      const feather = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022, fLen, 4, 8),
        f >= 3 ? mats.wingTip : mats.plumage
      );
      feather.scale.set(0.36, 1, 0.88);
      feather.rotation.x = Math.PI / 2 + 0.08 + t * 0.07;
      feather.rotation.z = side * (0.03 + t * 0.05);
      feather.position.set(side * (0.010 + t * 0.008), -0.014 - t * 0.016, -0.03 - t * 0.025);
      feather.castShadow = true;
      primaryFan.add(feather);
    }
    forearmGroup.add(primaryFan);

    // Cute feathered wing-tip grip pad (alula / mitten) wrapping right onto the handlebar grip!
    const gripHand = new THREE.Group();
    gripHand.position.set(0, 0, W2);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), mats.plumage);
    palm.scale.set(0.88, 0.78, 1.22);
    palm.castShadow = true;
    gripHand.add(palm);

    // Small charcoal alula thumb feathers curling naturally over the grip bar
    for (let k = -1; k <= 1; k++) {
      const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.052, 4, 6), mats.wingTip);
      tip.rotation.x = Math.PI * 0.75;
      tip.position.set(k * 0.016, -0.015, 0.028);
      gripHand.add(tip);
    }
    forearmGroup.add(gripHand);

    root.add(forearmGroup);
    return { side, upperGroup, forearmGroup, primaryFan, gripHand };
  }

  const leftWing = createWingRig(1);
  const rightWing = createWingRig(-1);

  const _wDir = new THREE.Vector3();
  const _wElbow = new THREE.Vector3();
  const _wHint = new THREE.Vector3();
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const _wUp = new THREE.Vector3();
  const _wMat = new THREE.Matrix4();

  function orientSegmentZ(obj, from, to, upHint) {
    obj.position.copy(from);
    _wDir.subVectors(to, from);
    const len = _wDir.length();
    if (len < 0.0001) return;
    _wDir.divideScalar(len);
    // Build orthonormal basis with +Z pointing from->to
    const right = new THREE.Vector3().crossVectors(upHint, _wDir);
    if (right.lengthSq() < 0.0001) {
      right.set(1, 0, 0);
    } else {
      right.normalize();
    }
    _wUp.crossVectors(_wDir, right).normalize();
    _wMat.makeBasis(right, _wUp, _wDir);
    obj.quaternion.setFromRotationMatrix(_wMat);
  }

  function solveWingIK(wing, shoulderPos, wristTarget, flapBlend) {
    const dx = wristTarget.x - shoulderPos.x;
    const dy = wristTarget.y - shoulderPos.y;
    const dz = wristTarget.z - shoulderPos.z;
    const dist = Math.min(W1 + W2 - 0.004, Math.max(0.08, Math.hypot(dx, dy, dz)));

    const cosA = THREE.MathUtils.clamp((W1 * W1 + dist * dist - W2 * W2) / (2 * W1 * dist), -1, 1);
    const along = W1 * cosA;
    const perp = Math.sqrt(Math.max(0, W1 * W1 - along * along));

    _wDir.set(dx, dy, dz).normalize();
    // Cruising: elbow bows naturally outward & slightly downward; flapping: slightly back-upward
    _wHint.set(wing.side * 1.0, THREE.MathUtils.lerp(-0.42, 0.25, flapBlend), -0.35);
    const dot = _wHint.dot(_wDir);
    _wHint.addScaledVector(_wDir, -dot).normalize();

    _wElbow.copy(shoulderPos).addScaledVector(_wDir, along).addScaledVector(_wHint, perp);

    const upVec = new THREE.Vector3(0, 1, 0);
    orientSegmentZ(wing.upperGroup, shoulderPos, _wElbow, upVec);
    orientSegmentZ(wing.forearmGroup, _wElbow, wristTarget, upVec);

    // Fan out primary feathers more dramatically when soaring/flapping!
    wing.primaryFan.rotation.x = THREE.MathUtils.lerp(0.0, -0.55, flapBlend);
    wing.primaryFan.scale.setScalar(THREE.MathUtils.lerp(0.92, 1.38, flapBlend));
  }

  // =========================================================================
  // 2-BONE ANALYTICAL IK LEGS + WEBBED ORANGE FEET (No protruding thigh balls!)
  // =========================================================================
  const L1 = 0.41; // Femur length
  const L2 = 0.42; // Tibia length

  function createWebbedFoot() {
    const foot = new THREE.Group();
    const webShape = new THREE.Shape();
    webShape.moveTo(0, 0);
    webShape.lineTo(-0.072, 0.14);
    webShape.quadraticCurveTo(-0.028, 0.125, 0, 0.155);
    webShape.quadraticCurveTo(0.028, 0.125, 0.072, 0.14);
    webShape.closePath();

    const webGeom = new THREE.ExtrudeGeometry(webShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSize: 0.005,
      bevelThickness: 0.005,
      bevelSegments: 2,
    });
    webGeom.rotateX(Math.PI / 2);
    webGeom.translate(0, 0.018, -0.045);
    const webMesh = new THREE.Mesh(webGeom, mats.legOrange);
    webMesh.castShadow = true;
    foot.add(webMesh);

    for (const a of [-0.36, 0, 0.36]) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.145, 7), mats.legOrange);
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = -a;
      toe.position.set(Math.sin(a) * 0.052, 0.014, 0.032);
      foot.add(toe);
    }
    return foot;
  }

  function createLegRig(side) {
    // Sleek tapered orange bird legs (no clunky overhanging white ball under the saddle!)
    const femurGeom = new THREE.CylinderGeometry(0.028, 0.021, L1, 10);
    femurGeom.translate(0, -L1 / 2, 0);
    const femur = new THREE.Mesh(femurGeom, mats.legOrange);
    femur.castShadow = true;
    root.add(femur);

    // Subtle tucked plumage cuff right at the hip inside the torso
    const hipCuff = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.085, 10), mats.plumage);
    hipCuff.rotation.x = Math.PI;
    hipCuff.position.set(0, -0.035, 0);
    femur.add(hipCuff);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), mats.legOrange);
    root.add(kneeJoint);

    const tibiaGeom = new THREE.CylinderGeometry(0.020, 0.017, L2, 10);
    tibiaGeom.translate(0, -L2 / 2, 0);
    const tibia = new THREE.Mesh(tibiaGeom, mats.legOrange);
    tibia.castShadow = true;
    root.add(tibia);

    const foot = createWebbedFoot();
    root.add(foot);

    return { side, femur, kneeJoint, tibia, foot };
  }

  const leftLeg = createLegRig(1);
  const rightLeg = createLegRig(-1);

  const _dir = new THREE.Vector3();
  const _knee = new THREE.Vector3();
  const _down = new THREE.Vector3(0, -1, 0);

  function solveLegIK(leg, hipPos, anklePos) {
    const dx = anklePos.x - hipPos.x;
    const dy = anklePos.y - hipPos.y;
    const dz = anklePos.z - hipPos.z;
    const dist = Math.min(L1 + L2 - 0.005, Math.max(0.08, Math.hypot(dx, dy, dz)));

    const cosA = THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const along = L1 * cosA;
    const perp = Math.sqrt(Math.max(0, L1 * L1 - along * along));

    _dir.set(dx, dy, dz).normalize();

    const bendHint = new THREE.Vector3(leg.side * 0.24, 0.16, 1.0);
    const dot = bendHint.dot(_dir);
    bendHint.addScaledVector(_dir, -dot).normalize();

    _knee.copy(hipPos).addScaledVector(_dir, along).addScaledVector(bendHint, perp);

    leg.femur.position.copy(hipPos);
    const femurDir = _dir.subVectors(_knee, hipPos).normalize();
    leg.femur.quaternion.setFromUnitVectors(_down, femurDir);

    leg.kneeJoint.position.copy(_knee);

    leg.tibia.position.copy(_knee);
    const tibiaDir = _dir.subVectors(anklePos, _knee).normalize();
    leg.tibia.quaternion.setFromUnitVectors(_down, tibiaDir);

    leg.foot.position.copy(anklePos);
    leg.foot.rotation.set(0.04, leg.side * 0.06, 0);
  }

  // Shoulder socket markers attached to bodyGroup so wing roots move with torso bob & lean!
  const leftShoulderAnchor = new THREE.Object3D();
  leftShoulderAnchor.position.set(0.215, 0.37, 0.05);
  bodyGroup.add(leftShoulderAnchor);

  const rightShoulderAnchor = new THREE.Object3D();
  rightShoulderAnchor.position.set(-0.215, 0.37, 0.05);
  bodyGroup.add(rightShoulderAnchor);

  // =========================================================================
  // SPRING PHYSICS & EXPRESSIVE STATES
  // =========================================================================
  let pouchVal = 0;
  let pouchVel = 0;
  let honkTimer = 0;
  let gulpTimer = 0;
  let flapEnergy = 0;
  let blinkTimer = 2.5;
  let blinkAmount = 0;

  const _hipL = new THREE.Vector3();
  const _hipR = new THREE.Vector3();
  const _shL = new THREE.Vector3();
  const _shR = new THREE.Vector3();
  const _soarTarget = new THREE.Vector3();
  const _wristTarget = new THREE.Vector3();

  return {
    root,
    headGroup,
    triggerHonk() {
      honkTimer = 0.65;
      pouchVel += 9.0;
      flapEnergy = Math.max(flapEnergy, 0.55);
    },
    triggerGulp() {
      gulpTimer = 0.9;
      pouchVel += 12.5;
      flapEnergy = Math.max(flapEnergy, 0.85);
    },
    triggerHopFlap() {
      flapEnergy = 1.0;
      pouchVel += 4.5;
    },
    update(dt, elapsed, params) {
      const {
        crankAngle,
        steerAngle,
        speedRatio,
        windStrength,
        isAirborne,
        isBoosting,
        leftPedalLocal,
        rightPedalLocal,
        leftGripLocal,
        rightGripLocal,
        lookTargetLocal,
      } = params;

      // Body subtle pedaling bob & turn lean
      const pedalBob = Math.sin(crankAngle * 2) * 0.020;
      const pedalSway = Math.cos(crankAngle) * 0.028;
      bodyGroup.position.y = 1.00 + pedalBob + (isAirborne ? 0.04 : 0);
      bodyGroup.rotation.z = pedalSway - steerAngle * 0.24;
      bodyGroup.rotation.x = isBoosting ? 0.22 : 0.04 + speedRatio * 0.04;

      // Update bodyGroup local transform before querying shoulder sockets
      bodyGroup.updateMatrix();
      _shL.copy(leftShoulderAnchor.position).applyMatrix4(bodyGroup.matrix);
      _shR.copy(rightShoulderAnchor.position).applyMatrix4(bodyGroup.matrix);

      // Hip positions tucked neatly inside lower flanks of torso
      _hipL.set(0.135 + pedalSway * 0.25, 1.05 + pedalBob * 0.4, -0.35);
      _hipR.set(-0.135 + pedalSway * 0.25, 1.05 + pedalBob * 0.4, -0.35);

      // Exact 2-bone IK to bicycle pedals!
      solveLegIK(leftLeg, _hipL, leftPedalLocal);
      solveLegIK(rightLeg, _hipR, rightPedalLocal);

      // Wings: blend between exact 2-bone IK gripping handlebars & joyful soaring flaps!
      if (isAirborne) {
        flapEnergy = THREE.MathUtils.lerp(flapEnergy, 1.0, dt * 8);
      } else if (isBoosting) {
        // During turbo sprint, keep a slight dramatic aero flap or occasional lift while mostly leaning in
        flapEnergy = THREE.MathUtils.lerp(flapEnergy, 0.72, dt * 6);
      } else {
        flapEnergy = Math.max(0, flapEnergy - dt * 1.45);
      }

      const flapWave = Math.sin(elapsed * (isBoosting ? 15 : 11.5));
      for (const [wing, shPos, gripPos] of [
        [leftWing, _shL, leftGripLocal],
        [rightWing, _shR, rightGripLocal],
      ]) {
        // Soaring wingtip position spread wide beside the rider
        _soarTarget.set(
          wing.side * 0.72,
          shPos.y + 0.08 + flapWave * 0.34,
          shPos.z - 0.08 + Math.cos(elapsed * 11.5) * 0.08
        );
        _wristTarget.copy(gripPos).lerp(_soarTarget, flapEnergy);
        solveWingIK(wing, shPos, _wristTarget, flapEnergy);
      }

      // Honk & Gulp jaw/pouch spring physics
      honkTimer = Math.max(0, honkTimer - dt);
      gulpTimer = Math.max(0, gulpTimer - dt);

      const springK = 120;
      const damping = 10;
      const targetPouch = gulpTimer > 0.25 ? 0.65 : isBoosting ? 0.12 : 0;
      pouchVel += ((targetPouch - pouchVal) * springK - pouchVel * damping) * dt;
      pouchVal += pouchVel * dt;

      const jawOpen =
        (honkTimer > 0 ? Math.sin((honkTimer / 0.65) * Math.PI) * 0.42 : 0) +
        (gulpTimer > 0.35 ? Math.sin(((gulpTimer - 0.35) / 0.55) * Math.PI) * 0.50 : 0);
      lowerJawGroup.rotation.x = jawOpen;

      const pouchStretch = Math.max(-0.18, pouchVal);
      pouchPivot.scale.set(
        1 + pouchStretch * 0.42,
        1 + pouchStretch * 0.68,
        1 + pouchStretch * 0.16
      );
      pouchPivot.rotation.z = Math.sin(elapsed * 9) * 0.035 * (0.5 + speedRatio);

      // Head look-at
      let targetYaw = steerAngle * 0.9;
      let targetPitch = isBoosting ? -0.12 : Math.sin(elapsed * 2.2) * 0.045;
      if (lookTargetLocal) {
        const dx = lookTargetLocal.x;
        const dy = lookTargetLocal.y - 1.85;
        const dz = Math.max(0.5, lookTargetLocal.z);
        targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.65, 0.65);
        targetPitch = THREE.MathUtils.clamp(-Math.atan2(dy, dz), -0.35, 0.35);
      }
      if (honkTimer > 0) targetPitch -= 0.26 * Math.sin((honkTimer / 0.65) * Math.PI);
      if (gulpTimer > 0 && gulpTimer < 0.35) targetPitch -= 0.32;

      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetYaw, dt * 6);
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetPitch, dt * 6);

      // Goggles slide down slightly during boost
      const goggleY = isBoosting ? 0.04 : 0.10;
      const goggleRot = isBoosting ? 0.02 : -0.35;
      gogglesGroup.position.y = THREE.MathUtils.lerp(gogglesGroup.position.y, goggleY, dt * 8);
      gogglesGroup.rotation.x = THREE.MathUtils.lerp(gogglesGroup.rotation.x, goggleRot, dt * 8);

      // Periodic eyelid blink
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkTimer = 2.4 + Math.random() * 3.2;
        blinkAmount = 1.0;
      }
      if (blinkAmount > 0) {
        blinkAmount = Math.max(0, blinkAmount - dt * 7);
      }
      const lidRot = -0.9 + Math.sin(blinkAmount * Math.PI) * 0.85;
      for (const lid of eyelids) lid.rotation.x = lidRot;

      // Tail wag
      tailGroup.rotation.x = 0.32 + Math.sin(elapsed * 7) * 0.07 * (0.4 + speedRatio);

      // Wind-simulated 3D flowing scarf ribbons
      const windSpeed = 4.5 + speedRatio * 7.5 + windStrength * 3.8;
      const amp = 0.032 + (speedRatio * 0.038 + windStrength * 0.032);
      for (const sr of scarfRibbons) {
        const pos = sr.mesh.geometry.attributes.position;
        const base = sr.basePos;
        for (let i = 0; i < pos.count; i++) {
          const bz = base[i * 3 + 2];
          const t = Math.min(1, Math.abs(bz) / sr.len);
          const wave1 = Math.sin(elapsed * windSpeed - t * 5.8 + sr.phase);
          const wave2 = Math.cos(elapsed * windSpeed * 1.35 - t * 8.5 + sr.phase);
          const bx = base[i * 3];
          const by = base[i * 3 + 1];
          pos.setXYZ(
            i,
            bx + wave1 * amp * t * 1.4 - steerAngle * 0.14 * t,
            by + wave2 * amp * t * 0.75 - 0.08 * t * t,
            bz
          );
        }
        pos.needsUpdate = true;
        sr.mesh.geometry.computeVertexNormals();
      }
    },
  };
}
