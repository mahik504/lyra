"use client";

/**
 * Crimson plasma core.
 * Technique (not a paste): nimitz Plasma Globe — Shadertoy XsjXRm.
 * High-poly FBM displace + fresnel + HDR filaments. Recoded for R3F.
 */
import { shaderMaterial } from "@react-three/drei";
import { extend, type ThreeElement } from "@react-three/fiber";
import * as THREE from "three";

export const PlasmaCoreMaterial = shaderMaterial(
  {
    uTime: 0,
    uEnergy: 0.38,
    uFocus: 0,
    uVoice: 0,
    uChurn: 0,
    uAlarm: 0,
    uWin: 0,
    uReduced: 0,
    uColorA: new THREE.Color("#210e0b"),
    uColorB: new THREE.Color("#ff0000"),
    uColorCore: new THREE.Color("#ffdad4"),
  },
  /* glsl */ `
    uniform float uTime;
    uniform float uEnergy;
    uniform float uFocus;
    uniform float uVoice;
    uniform float uChurn;
    uniform float uReduced;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    varying float vNoise;

    vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

    float snoise(vec3 v) {
      const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + 2.0 * C.xxx;
      vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
      i = mod(i, 289.0);
      vec4 p = permute(permute(permute(
          i.z + vec4(0.0, i1.z, i2.z, 1.0))
        + i.y + vec4(0.0, i1.y, i2.y, 1.0))
        + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 1.0 / 7.0;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0) * 2.0 + 1.0;
      vec4 s1 = floor(b1) * 2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
      m *= m;
      return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
    }

    void main() {
      float t = uTime * (0.28 + uVoice * 1.1 + uChurn * 0.55);
      float n1 = snoise(position * (2.15 + uChurn * 1.35) + vec3(t, t * 0.37, -t * 0.21));
      float n2 = snoise(position * (4.4 + uFocus) - vec3(t * 0.6));
      float n = n1 * 0.72 + n2 * 0.28;
      vNoise = n;
      float amount = (1.0 - uReduced) * (0.055 + uEnergy * 0.11 + uFocus * 0.05 + uVoice * 0.09 + uChurn * 0.1);
      vec3 displaced = position + normal * n * amount;
      vec4 world = modelMatrix * vec4(displaced, 1.0);
      vWorldPos = world.xyz;
      vNormal = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  /* glsl */ `
    uniform float uTime;
    uniform float uEnergy;
    uniform float uFocus;
    uniform float uVoice;
    uniform float uChurn;
    uniform float uAlarm;
    uniform float uWin;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorCore;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    varying float vNoise;

    void main() {
      vec3 nrm = normalize(vNormal);
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float fresnel = pow(1.0 - max(dot(viewDir, nrm), 0.0), 2.35);

      float w1 = sin(vWorldPos.x * 7.2 + uTime * (2.1 + uVoice * 3.4) + vNoise * 2.0);
      float w2 = cos(vWorldPos.y * 8.1 - uTime * (2.6 + uChurn * 1.8));
      float w3 = sin(vWorldPos.z * 6.4 + uTime * 1.7 + uFocus * 2.2);
      float plasma = (w1 + w2 + w3) / 3.0;
      float filament = smoothstep(0.15, 0.92, abs(plasma));

      vec3 wine = uColorA;
      vec3 blood = uColorB;
      vec3 base = mix(wine, blood, 0.45 + plasma * 0.28 + uEnergy * 0.2);
      vec3 hdr = mix(base, uColorCore * (2.4 + uEnergy * 3.2), fresnel * (0.55 + uVoice * 0.35));
      hdr += blood * filament * (1.15 + uEnergy * 1.8 + uFocus * 0.7);
      hdr += blood * pow(fresnel, 1.4) * (1.8 + uEnergy * 2.4);

      vec3 alarm = vec3(1.0, 0.36, 0.48);
      vec3 win = vec3(0.46, 0.96, 0.7);
      hdr = mix(hdr, alarm * 2.1, uAlarm * 0.55);
      hdr = mix(hdr, win * 2.0, uWin * 0.4);

      gl_FragColor = vec4(hdr, 1.0);
    }
  `,
);

extend({ PlasmaCoreMaterial });

export type PlasmaCoreMaterialImpl = InstanceType<typeof PlasmaCoreMaterial>;

declare module "@react-three/fiber" {
  interface ThreeElements {
    plasmaCoreMaterial: ThreeElement<typeof PlasmaCoreMaterial>;
  }
}
