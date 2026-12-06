import * as THREE from 'three';

/**
 * Generates crisp procedural PBR canvas textures so the 3D scene has zero
 * external asset dependencies and loads instantaneously from any CDN.
 */
export function createWoodPlankTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm weathered boardwalk cedar base
  ctx.fillStyle = '#9c7149';
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankH = 512 / plankCount;

  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const toneShift = (Math.sin(i * 2.7) * 14) | 0;
    const r = Math.min(255, Math.max(0, 152 + toneShift));
    const g = Math.min(255, Math.max(0, 110 + toneShift * 0.8));
    const b = Math.min(255, Math.max(0, 74 + toneShift * 0.6));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y + 2, 512, plankH - 4);

    // Fine wood grain streaks
    for (let s = 0; s < 36; s++) {
      const gy = y + 3 + Math.random() * (plankH - 6);
      ctx.strokeStyle =
        s % 2 === 0 ? 'rgba(65, 38, 18, 0.14)' : 'rgba(225, 190, 150, 0.1)';
      ctx.lineWidth = 0.8 + Math.random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(
        170,
        gy + (Math.random() - 0.5) * 4,
        340,
        gy + (Math.random() - 0.5) * 4,
        512,
        gy
      );
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = '#3c2614';
    ctx.fillRect(0, y, 512, 3);

    // Subtle nail heads
    ctx.fillStyle = '#47362b';
    for (const nx of [26, 486]) {
      ctx.beginPath();
      ctx.arc(nx, y + plankH * 0.3, 2.6, 0, Math.PI * 2);
      ctx.arc(nx, y + plankH * 0.7, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  return tex;
}

export function createWickerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#a4753d';
  ctx.fillRect(0, 0, 256, 256);

  const step = 16;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const alt = ((x / step) + (y / step)) % 2 === 0;
      ctx.fillStyle = alt ? '#c99754' : '#855a2b';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      ctx.fillStyle = alt ? 'rgba(255,235,200,0.22)' : 'rgba(40,22,8,0.22)';
      if (alt) {
        ctx.fillRect(x + 2, y + 3, step - 4, 4);
      } else {
        ctx.fillRect(x + 3, y + 2, 4, step - 4);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 240, 200, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 190, 120, 0.18)');
  grad.addColorStop(1, 'rgba(255, 160, 80, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFeatherTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fbf8f1';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle overlapping scalloped plumage pattern
  ctx.strokeStyle = 'rgba(185, 175, 158, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) {
    const y = row * 24;
    const offset = (row % 2) * 16;
    for (let x = -16; x < 280; x += 32) {
      ctx.beginPath();
      ctx.arc(x + offset, y, 16, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}
