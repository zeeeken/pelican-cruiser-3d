import * as THREE from 'three';
import { createFeatherTexture } from './textures.js';

/**
 * Builds an articulated, expressive 3D Pelican with:
 * - Analytical 2-Bone Inverse Kinematics (IK) legs locked to the rotating bike pedals
 * - Layered primary flight feathers that smoothly blend between steering & soaring flaps
 * - Spring-physics coral gular throat pouch that swells & jiggles when honking or catching fish
 * - Retro brass aviator goggles & real-time wind-simulated flowing crimson scarf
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
      color: 0xfff0d4,
      roughness: 0.78,
    }),
    wingTip: new THREE.MeshStandardMaterial({
      color: 0x263140, // Authentic charcoal-slate primary wing tips
      roughness: 0.65,
    }),
    billUpper: new THREE.MeshStandardMaterial({
      color: 0xf4b95a,
      roughness: 0.34,
      metalness: 0.06,
    }),
    billTip: new THREE.MeshStandardMaterial({
      color: 0xe65c2e,
      roughness: 0.28,
    }),
    pouch: new THREE.MeshPhysicalMaterial({
      color: 0xff825c,
      roughness: 0.38,
      metalness: 0.0,
      transmission: 0.14,
      thickness: 0.4,
      sheen: 0.4,
      sheenColor: new THREE.Color(0xffbfa3),
    }),
    legOrange: new THREE.MeshStandardMaterial({
      color: 0xf27d29,
      roughness: 0.55,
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
      color: 0xd9383a,
      roughness: 0.85,
      side: THREE.DoubleSide,
    }),
  };

  // =========================================================================
  // UPPER BODY GROUP (bobs & leans with pedaling and steering)
  // =========================================================================
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 1.02, -0.34);
  root.add(bodyGroup);

  // Sculpted plump torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 20), mats.plumage);
  torso.scale.set(0.95, 1.15, 1.32);
  torso.position.set(0, 0.23, -0.02);
  torso.rotation.x = 0.28;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Soft warm breast puff
  const breast = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), mats.creamBreast);
  breast.scale.set(0.92, 1.05, 0.92);
  breast.position.set(0, 0.28, 0.13);
  bodyGroup.add(breast);

  // Upturned layered tail feathers
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.14, -0.35);
  tailGroup.rotation.x = 0.35;
  for (let i = -2; i <= 2; i++) {
    const feather = new THREE.Mesh(
      new THREE.ConeGeometry(0.052, 0.28, 8),
      Math.abs(i) === 2 ? mats.wingTip : mats.plumage
    );
    feather.scale.set(1, 1, 0.28);
    feather.rotation.x = -Math.PI * 0.55;
    feather.rotation.z = i * 0.16;
    feather.position.set(i * 0.036, 0.01 * (2 - Math.abs(i)), -0.08);
    feather.castShadow = true;
    tailGroup.add(feather);
  }
  bodyGroup.add(tailGroup);

  // =========================================================================
  // GRACEFUL S-CURVED NECK & HEAD
  // =========================================================================
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.36, 0.12),
    new THREE.Vector3(0, 0.54, 0.22),
    new THREE.Vector3(0, 0.72, 0.17),
    new THREE.Vector3(0, 0.86, 0.22),
  ]);
  const neckMesh = new THREE.Mesh(
    new THREE.TubeGeometry(neckCurve, 18, 0.092, 12, false),
    mats.plumage
  );
  neckMesh.castShadow = true;
  bodyGroup.add(neckMesh);

  // Head pivot
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.87, 0.23);
  bodyGroup.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 16), mats.plumage);
  cranium.scale.set(0.92, 0.96, 1.12);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Cute windswept head crest tufts
  for (let i = 0; i < 3; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.13, 7), mats.creamBreast);
    tuft.position.set(0, 0.12 - i * 0.015, -0.06 - i * 0.045);
    tuft.rotation.x = -0.75 - i * 0.22;
    headGroup.add(tuft);
  }

  // Expressive Eyes with blinking eyelids
  const eyelids = [];
  for (const side of [-1, 1]) {
    const eyeRing = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mats.eyeWhite);
    eyeRing.position.set(side * 0.108, 0.032, 0.065);
    headGroup.add(eyeRing);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), mats.pupil);
    pupil.position.set(side * 0.124, 0.034, 0.082);
    headGroup.add(pupil);

    // Specular sparkle catchlight
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(side * 0.136, 0.044, 0.095);
    headGroup.add(glint);

    // Upper eyelid
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.039, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      mats.plumage
    );
    lid.position.copy(eyeRing.position);
    lid.rotation.x = -0.9;
    headGroup.add(lid);
    eyelids.push(lid);
  }

  // Retro Aviator Goggles perched stylishly on forehead (lowers slightly on boost!)
  const gogglesGroup = new THREE.Group();
  gogglesGroup.position.set(0, 0.105, 0.065);
  gogglesGroup.rotation.x = -0.35;
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.142, 0.014, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b2617, roughness: 0.7 })
  );
  strap.rotation.x = Math.PI / 2;
  strap.position.set(0, -0.02, -0.065);
  gogglesGroup.add(strap);

  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 10, 20), mats.brass);
    rim.position.set(side * 0.058, 0, 0.055);
    rim.rotation.y = side * 0.25;
    gogglesGroup.add(rim);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 16), mats.goggleLens);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(side * 0.058, 0, 0.055);
    lens.rotation.z = -side * 0.25;
    gogglesGroup.add(lens);
  }
  headGroup.add(gogglesGroup);

  // =========================================================================
  // ICONIC PELICAN BILL & SPRING-PHYSICS GULAR THROAT POUCH
  // =========================================================================
  const upperBillGroup = new THREE.Group();
  upperBillGroup.position.set(0, 0.01, 0.11);
  headGroup.add(upperBillGroup);

  // Upper mandible: long, broad, slightly flattened beak
  const upperBill = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.56, 12), mats.billUpper);
  upperBill.rotation.x = Math.PI / 2;
  upperBill.scale.set(1.05, 1.0, 0.52);
  upperBill.position.set(0, 0.018, 0.26);
  upperBill.castShadow = true;
  upperBillGroup.add(upperBill);

  // Hooked crimson beak tip (nail) — snugly integrated at tip
  const billHook = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), mats.billTip);
  billHook.scale.set(0.88, 1.15, 1.15);
  billHook.position.set(0, 0.008, 0.495);
  upperBillGroup.add(billHook);

  // Articulated Lower Jaw + Deformable Coral Throat Pouch
  const lowerJawGroup = new THREE.Group();
  lowerJawGroup.position.set(0, -0.012, 0.11);
  headGroup.add(lowerJawGroup);

  // Slender lower jaw rim
  const lowerRim = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.52, 10), mats.billUpper);
  lowerRim.rotation.x = Math.PI / 2;
  lowerRim.scale.set(1.02, 1.0, 0.26);
  lowerRim.position.set(0, -0.01, 0.24);
  lowerJawGroup.add(lowerRim);

  // Iconic bulbous coral-amber throat pouch (scales & jiggles!)
  const pouchPivot = new THREE.Group();
  pouchPivot.position.set(0, -0.02, 0.21);
  const pouchMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mats.pouch);
  pouchMesh.scale.set(0.76, 1.08, 2.25);
  pouchMesh.position.set(0, -0.075, 0.01);
  pouchMesh.castShadow = true;
  pouchPivot.add(pouchMesh);
  lowerJawGroup.add(pouchPivot);

  // =========================================================================
  // WIND-SIMULATED CRIMSON KNIT SCARF
  // =========================================================================
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.036, 10, 20), mats.scarf);
  scarfCollar.rotation.x = Math.PI / 2 + 0.15;
  scarfCollar.position.set(0, 0.44, 0.16);
  bodyGroup.add(scarfCollar);

  // Two multi-segment flowing scarf ribbons
  const scarfRibbons = [];
  for (let r = 0; r < 2; r++) {
    const segs = 16;
    const len = r === 0 ? 0.68 : 0.52;
    const geom = new THREE.PlaneGeometry(0.075, len, 2, segs);
    // Shift so y=0 is at the neck attachment and vertices trail along -Z
    geom.rotateX(Math.PI / 2);
    geom.translate(0, 0, -len / 2);
    const ribbon = new THREE.Mesh(geom, mats.scarf);
    ribbon.position.set(r === 0 ? 0.06 : -0.05, 0.43 - r * 0.02, 0.1);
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
  // ARTICULATED LAYERED WINGS (Left & Right)
  // =========================================================================
  function createWing(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23, 0.34, 0.02);

    // Upper wing covert
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mats.plumage);
    upper.scale.set(0.42, 0.92, 1.55);
    upper.position.set(side * 0.06, -0.04, 0.11);
    upper.castShadow = true;
    shoulder.add(upper);

    // Forearm + fan of 6 layered primary feathers with dark charcoal tips
    const forearm = new THREE.Group();
    forearm.position.set(side * 0.07, -0.07, 0.24);
    shoulder.add(forearm);

    for (let f = 0; f < 6; f++) {
      const t = f / 5;
      const featherLen = 0.34 + (1 - Math.abs(t - 0.35)) * 0.14;
      const feather = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.026, featherLen, 4, 8),
        f >= 3 ? mats.wingTip : mats.plumage
      );
      feather.scale.set(0.32, 1, 0.72);
      feather.rotation.x = Math.PI / 2 - 0.18 + t * 0.42;
      feather.rotation.z = side * (0.06 + t * 0.18);
      feather.position.set(side * (0.02 + t * 0.03), -t * 0.055, 0.06 - t * 0.07);
      feather.castShadow = true;
      forearm.add(feather);
    }

    return { shoulder, forearm };
  }

  const leftWing = createWing(1);
  const rightWing = createWing(-1);
  bodyGroup.add(leftWing.shoulder);
  bodyGroup.add(rightWing.shoulder);

  // =========================================================================
  // 2-BONE ANALYTICAL IK LEGS + WEBBED ORANGE FEET
  // =========================================================================
  const L1 = 0.42; // Femur length
  const L2 = 0.44; // Tibia length

  function createWebbedFoot() {
    const foot = new THREE.Group();
    // Webbed triangle fan
    const webShape = new THREE.Shape();
    webShape.moveTo(0, 0);
    webShape.lineTo(-0.075, 0.14);
    webShape.quadraticCurveTo(-0.03, 0.125, 0, 0.155);
    webShape.quadraticCurveTo(0.03, 0.125, 0.075, 0.14);
    webShape.closePath();

    const webGeom = new THREE.ExtrudeGeometry(webShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSize: 0.005,
      bevelThickness: 0.005,
      bevelSegments: 2,
    });
    webGeom.rotateX(Math.PI / 2);
    webGeom.translate(0, 0.018, -0.04);
    const webMesh = new THREE.Mesh(webGeom, mats.legOrange);
    webMesh.castShadow = true;
    foot.add(webMesh);

    // 3 cute toes
    for (const a of [-0.36, 0, 0.36]) {
      const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.15, 7), mats.legOrange);
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = -a;
      toe.position.set(Math.sin(a) * 0.055, 0.014, 0.035);
      foot.add(toe);
    }
    return foot;
  }

  function createLegRig(side) {
    const hipLocal = new THREE.Vector3(side * 0.135, 0.96, -0.34);

    // Feathered drumstick top + orange femur
    const femurGeom = new THREE.CylinderGeometry(0.026, 0.02, L1, 10);
    femurGeom.translate(0, -L1 / 2, 0);
    const femur = new THREE.Mesh(femurGeom, mats.legOrange);
    femur.castShadow = true;
    root.add(femur);

    const thighPuff = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), mats.plumage);
    thighPuff.scale.set(0.85, 1.15, 0.95);
    thighPuff.position.set(0, -0.05, 0);
    femur.add(thighPuff);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), mats.legOrange);
    root.add(kneeJoint);

    const tibiaGeom = new THREE.CylinderGeometry(0.018, 0.015, L2, 10);
    tibiaGeom.translate(0, -L2 / 2, 0);
    const tibia = new THREE.Mesh(tibiaGeom, mats.legOrange);
    tibia.castShadow = true;
    root.add(tibia);

    const foot = createWebbedFoot();
    root.add(foot);

    return { side, hipLocal, femur, kneeJoint, tibia, foot };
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

    // Law of cosines for knee bend angle
    const cosA = THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const along = L1 * cosA;
    const perp = Math.sqrt(Math.max(0, L1 * L1 - along * along));

    // Unit vector from hip to ankle
    _dir.set(dx, dy, dz).normalize();

    // Knee bends forward (+Z) and slightly outward (side * 0.2)
    const bendHint = new THREE.Vector3(leg.side * 0.22, 0.15, 1.0);
    // Project hint perpendicular to _dir
    const dot = bendHint.dot(_dir);
    bendHint.addScaledVector(_dir, -dot).normalize();

    _knee.copy(hipPos).addScaledVector(_dir, along).addScaledVector(bendHint, perp);

    // Orient femur from hip to knee
    leg.femur.position.copy(hipPos);
    const femurDir = _dir.subVectors(_knee, hipPos).normalize();
    leg.femur.quaternion.setFromUnitVectors(_down, femurDir);

    leg.kneeJoint.position.copy(_knee);

    // Orient tibia from knee to ankle
    leg.tibia.position.copy(_knee);
    const tibiaDir = _dir.subVectors(anklePos, _knee).normalize();
    leg.tibia.quaternion.setFromUnitVectors(_down, tibiaDir);

    // Place webbed foot flat on the pedal
    leg.foot.position.copy(anklePos);
    leg.foot.rotation.set(0.06, leg.side * 0.08, 0);
  }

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
        lookTargetLocal,
      } = params;

      // Body subtle pedaling bob & turn lean
      const pedalBob = Math.sin(crankAngle * 2) * 0.022;
      const pedalSway = Math.cos(crankAngle) * 0.032;
      bodyGroup.position.y = 1.02 + pedalBob + (isAirborne ? 0.04 : 0);
      bodyGroup.rotation.z = pedalSway - steerAngle * 0.28;
      bodyGroup.rotation.x = isBoosting ? 0.24 : 0.05 + speedRatio * 0.05;

      // Hip positions follow body sway gently
      _hipL.set(0.135 + pedalSway * 0.3, 0.96 + pedalBob * 0.5, -0.34);
      _hipR.set(-0.135 + pedalSway * 0.3, 0.96 + pedalBob * 0.5, -0.34);

      // Exact 2-bone IK to pedals!
      solveLegIK(leftLeg, _hipL, leftPedalLocal);
      solveLegIK(rightLeg, _hipR, rightPedalLocal);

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
        (gulpTimer > 0.35 ? Math.sin(((gulpTimer - 0.35) / 0.55) * Math.PI) * 0.52 : 0);
      lowerJawGroup.rotation.x = jawOpen;

      const pouchStretch = Math.max(-0.2, pouchVal);
      pouchPivot.scale.set(
        1 + pouchStretch * 0.45,
        1 + pouchStretch * 0.72,
        1 + pouchStretch * 0.18
      );
      pouchPivot.rotation.z = Math.sin(elapsed * 9) * 0.04 * (0.5 + speedRatio);

      // Head animation: look into turns, nod during gulp, peek at flying fish
      let targetYaw = steerAngle * 0.9;
      let targetPitch = isBoosting ? -0.14 : Math.sin(elapsed * 2.2) * 0.05;
      if (lookTargetLocal) {
        const dx = lookTargetLocal.x;
        const dy = lookTargetLocal.y - 1.85;
        const dz = Math.max(0.5, lookTargetLocal.z);
        targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.65, 0.65);
        targetPitch = THREE.MathUtils.clamp(-Math.atan2(dy, dz), -0.35, 0.35);
      }
      if (honkTimer > 0) targetPitch -= 0.28 * Math.sin((honkTimer / 0.65) * Math.PI);
      if (gulpTimer > 0 && gulpTimer < 0.35) targetPitch -= 0.35;

      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetYaw, dt * 6);
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetPitch, dt * 6);

      // Goggles slide slightly down toward eyes during boost!
      const goggleY = isBoosting ? 0.042 : 0.105;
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

      // Wings: blend between handlebar-cruising pose and joyful flapping!
      if (isAirborne || isBoosting) {
        flapEnergy = THREE.MathUtils.lerp(flapEnergy, 1.0, dt * 7);
      } else {
        flapEnergy = Math.max(0, flapEnergy - dt * 1.15);
      }

      const flapWave = Math.sin(elapsed * (isBoosting ? 16 : 11.5));
      for (const [wing, side] of [
        [leftWing, 1],
        [rightWing, -1],
      ]) {
        // Base cruising pose: wings angled slightly forward-down toward handlebars
        const cruiseRoll = side * (-0.18 + Math.sin(crankAngle) * 0.04);
        const cruisePitch = -0.25 + steerAngle * side * 0.22;
        const cruiseYaw = side * (0.14 - steerAngle * 0.15);

        // Flapping soar pose: spread wide & beat up/down
        const soarRoll = side * (-1.15 + flapWave * 0.58);
        const soarPitch = 0.05 + Math.cos(elapsed * 11.5) * 0.18;
        const soarYaw = side * -0.45;

        wing.shoulder.rotation.z = THREE.MathUtils.lerp(cruiseRoll, soarRoll, flapEnergy);
        wing.shoulder.rotation.x = THREE.MathUtils.lerp(cruisePitch, soarPitch, flapEnergy);
        wing.shoulder.rotation.y = THREE.MathUtils.lerp(cruiseYaw, soarYaw, flapEnergy);
        wing.forearm.rotation.z = side * (flapEnergy * flapWave * 0.35);
      }

      // Tail wag
      tailGroup.rotation.x = 0.35 + Math.sin(elapsed * 7) * 0.08 * (0.4 + speedRatio);

      // Wind-simulated flowing scarf ribbons
      const windSpeed = 4.5 + speedRatio * 7.5 + windStrength * 3.8;
      const amp = 0.035 + (speedRatio * 0.04 + windStrength * 0.035);
      for (const sr of scarfRibbons) {
        const pos = sr.mesh.geometry.attributes.position;
        const base = sr.basePos;
        for (let i = 0; i < pos.count; i++) {
          const bz = base[i * 3 + 2]; // 0 at neck -> -len at tip
          const t = Math.min(1, Math.abs(bz) / sr.len);
          const wave1 = Math.sin(elapsed * windSpeed - t * 6.0 + sr.phase);
          const wave2 = Math.cos(elapsed * windSpeed * 1.4 - t * 9.5 + sr.phase);
          const bx = base[i * 3];
          const by = base[i * 3 + 1];
          pos.setXYZ(
            i,
            bx + wave1 * amp * t * 1.6 - steerAngle * 0.15 * t,
            by + wave2 * amp * t * 0.9 - (1 - Math.min(1, speedRatio)) * 0.12 * t * t,
            bz
          );
        }
        pos.needsUpdate = true;
        sr.mesh.geometry.computeVertexNormals();
      }
    },
  };
}
