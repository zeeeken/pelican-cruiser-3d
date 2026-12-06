import * as THREE from 'three';

/**
 * Custom GLSL Procedural Sky Dome:
 * Continuous time-of-day sky with Rayleigh/Mie horizon glow, solar disc,
 * drifting volumetric-feel clouds, and twinkling starfield at night.
 */
export function createSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.7, 0.16, 0.65).normalize() },
      uZenithColor: { value: new THREE.Color(0x1b3368) },
      uHorizonColor: { value: new THREE.Color(0xff9b54) },
      uSunColor: { value: new THREE.Color(0xffe09e) },
      uNightFactor: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform float uNightFactor;

      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Smooth atmospheric gradient
        vec3 sky = mix(uHorizonColor, uZenithColor, pow(h, 0.52));

        // Sun disc & Mie scattering halo
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float sunHalo = pow(sunDot, 10.0) * 0.45 + pow(sunDot, 64.0) * 0.65;
        float sunDisc = smoothstep(0.9972, 0.9992, sunDot) * (1.0 - uNightFactor * 0.85);
        sky += uSunColor * sunHalo * (1.0 - uNightFactor * 0.7);
        sky += vec3(1.0, 0.96, 0.86) * sunDisc * 2.2;

        // Soft drifting coastal clouds above horizon
        if (dir.y > 0.02) {
          vec2 cloudUV = dir.xz / (dir.y + 0.18) * 1.45 + vec2(uTime * 0.015, uTime * 0.008);
          float c = fbm(cloudUV);
          float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(0.02, 0.22, dir.y) * (1.0 - smoothstep(0.65, 0.98, dir.y));
          vec3 cloudLit = mix(uHorizonColor * 1.15, vec3(1.0, 0.96, 0.92), 0.45);
          cloudLit = mix(cloudLit, vec3(0.16, 0.22, 0.36), uNightFactor * 0.85);
          sky = mix(sky, cloudLit, cloudMask * 0.52);
        }

        // Twinkling stars at night
        if (uNightFactor > 0.05 && dir.y > 0.04) {
          vec2 starGrid = floor(dir.xz / (dir.y + 0.25) * 130.0);
          float starSeed = hash(starGrid);
          if (starSeed > 0.988) {
            float twinkle = 0.6 + 0.4 * sin(uTime * (2.5 + starSeed * 6.0) + starSeed * 40.0);
            float starAlpha = smoothstep(0.04, 0.25, dir.y) * uNightFactor * twinkle;
            sky += vec3(0.85, 0.92, 1.0) * starAlpha * 1.3;
          }
        }

        // Warm horizon mist blend near y = 0
        float belowMask = smoothstep(0.06, -0.05, dir.y);
        sky = mix(sky, uHorizonColor * 0.72, belowMask);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

/**
 * Custom GLSL Animated Coastal Ocean Shader:
 * Multi-wave Gerstner-like surface, sparkling solar glitter path, Fresnel sky reflection,
 * turquoise coastal shallow-to-deep color gradient, and animated shore foam near boardwalk.
 */
export function createOceanMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScrollZ: { value: 0 },
      uWind: { value: 1.0 },
      uSunDir: { value: new THREE.Vector3(-0.7, 0.16, 0.65).normalize() },
      uSunColor: { value: new THREE.Color(0xffd28a) },
      uSkyColor: { value: new THREE.Color(0xff9b54) },
      uDeepColor: { value: new THREE.Color(0x062c43) },
      uShallowColor: { value: new THREE.Color(0x0e7c86) },
      uNightFactor: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uScrollZ;
      uniform float uWind;

      varying vec3 vWorldPos;
      varying float vWaveH;

      float waveHeight(vec2 p, float t, float w) {
        float h = 0.0;
        h += sin(p.x * 0.18 + t * 1.45 + p.y * 0.06) * 0.24 * w;
        h += sin(p.x * 0.34 - t * 1.9 + p.y * 0.22) * 0.13 * w;
        h += cos(p.y * 0.42 + t * 2.2 - p.x * 0.15) * 0.08 * w;
        return h;
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec2 sampleP = vec2(wp.x, wp.z + uScrollZ);
        float h = waveHeight(sampleP, uTime, uWind);
        wp.y += h;
        vWorldPos = wp.xyz;
        vWaveH = h;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uScrollZ;
      uniform float uWind;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform float uNightFactor;

      varying vec3 vWorldPos;
      varying float vWaveH;

      void main() {
        vec2 p = vec2(vWorldPos.x, vWorldPos.z + uScrollZ);

        // Analytical micro-ripple normal for crisp sunlight glitter
        float nx = cos(p.x * 0.18 + uTime * 1.45 + p.y * 0.06) * 0.12 * uWind
                 + cos(p.x * 0.72 - uTime * 2.8 + p.y * 0.48) * 0.08 * uWind
                 + sin(p.x * 1.65 + uTime * 3.6 - p.y * 1.1) * 0.04;
        float nz = cos(p.y * 0.42 + uTime * 2.2 - p.x * 0.15) * 0.09 * uWind
                 + sin(p.y * 0.95 + uTime * 3.1 + p.x * 0.6) * 0.06 * uWind;
        vec3 N = normalize(vec3(-nx, 1.0, -nz));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        // Shallow turquoise near boardwalk (x around +3..+6) -> deep ocean toward -X
        float shallowMask = smoothstep(-28.0, 6.0, vWorldPos.x);
        vec3 waterCol = mix(uDeepColor, uShallowColor, shallowMask);

        // Fresnel sky reflection
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
        waterCol = mix(waterCol, uSkyColor * 0.92, clamp(fresnel * 0.85, 0.0, 0.85));

        // Sparkling sun specular glitter path
        vec3 H = normalize(L + V);
        float specTight = pow(max(dot(N, H), 0.0), 160.0) * 2.1;
        float specBroad = pow(max(dot(N, H), 0.0), 22.0) * 0.35;
        waterCol += uSunColor * (specTight + specBroad) * (1.0 - uNightFactor * 0.55);

        // Shoreline & wave crest foam
        float shoreDist = abs(vWorldPos.x - 4.2);
        float shoreWave = sin(shoreDist * 2.2 - uTime * 2.6 + sin(p.y * 0.25) * 1.5);
        float shoreFoam = smoothstep(5.5, 0.4, shoreDist) * smoothstep(0.35, 0.85, shoreWave);
        float crestFoam = smoothstep(0.24, 0.42, vWaveH) * 0.4;
        float foam = clamp(shoreFoam * 0.85 + crestFoam, 0.0, 1.0);
        vec3 foamColor = mix(vec3(0.96, 0.98, 1.0), vec3(0.22, 0.82, 0.95), uNightFactor * 0.55);
        waterCol = mix(waterCol, foamColor, foam * 0.72);

        // Distance atmospheric horizon fog blend
        float dist = length(vWorldPos.xz - cameraPosition.xz);
        float fog = smoothstep(65.0, 215.0, dist);
        waterCol = mix(waterCol, uSkyColor * 0.82, fog);

        gl_FragColor = vec4(waterCol, 1.0);
      }
    `,
  });
}
