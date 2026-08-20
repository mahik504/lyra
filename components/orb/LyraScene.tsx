"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, EffectComposer, Glitch, Vignette } from "@react-three/postprocessing";
import { MeshTransmissionMaterial, Sparkles, Stars } from "@react-three/drei";
import { ChromaticAberrationEffect, GlitchMode } from "postprocessing";
import * as THREE from "three";
import type { LyraOrbApi } from "@/lib/orb/api";
import {
  BASE_DISTANCE,
  BLOOD,
  CORAL,
  HOME_PHI,
  HOME_THETA,
  MAX_DISTANCE,
  MIN_DISTANCE,
  STATE_ENERGY,
  STATE_SCALE,
} from "@/lib/orb/config";
import { type OrbState } from "@/lib/lyra/state";
import "./PlasmaCoreMaterial";
import type { PlasmaCoreMaterialImpl } from "./PlasmaCoreMaterial";

interface SceneProps {
  state: OrbState;
  voiceCapturing: boolean;
  reducedMotion: boolean;
  apiRef: MutableRefObject<LyraOrbApi | null>;
}

interface Drive {
  energy: number;
  scale: number;
  focus: number;
  voice: number;
  churn: number;
  alarm: number;
  win: number;
}

type DriveRef = MutableRefObject<Drive>;

function hexColor(hex: number): string {
  return `#${hex.toString(16).padStart(6, "0")}`;
}

function CameraRig({
  reducedMotion,
  apiRef,
  liveState,
}: Pick<SceneProps, "reducedMotion" | "apiRef"> & { liveState: MutableRefObject<OrbState> }) {
  const { camera, gl } = useThree();
  const spherical = useRef({
    theta: HOME_THETA,
    phi: HOME_PHI,
    distance: BASE_DISTANCE,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const canvas = gl.domElement;
    const view = spherical.current;

    const onDown = (event: PointerEvent) => {
      view.dragging = true;
      view.lastX = event.clientX;
      view.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (!view.dragging) return;
      const dx = event.clientX - view.lastX;
      const dy = event.clientY - view.lastY;
      view.lastX = event.clientX;
      view.lastY = event.clientY;
      view.theta -= dx * 0.005;
      view.phi = THREE.MathUtils.clamp(view.phi + dy * 0.005, -1.15, 1.15);
    };
    const onUp = (event: PointerEvent) => {
      view.dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      view.distance = THREE.MathUtils.clamp(view.distance + event.deltaY * 0.01, MIN_DISTANCE, MAX_DISTANCE);
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    apiRef.current = {
      setState(next) {
        liveState.current = next;
      },
      rotateBy(deltaTheta, deltaPhi) {
        view.theta += deltaTheta;
        view.phi = THREE.MathUtils.clamp(view.phi + deltaPhi, -1.15, 1.15);
      },
      zoomBy(factor) {
        view.distance = THREE.MathUtils.clamp(view.distance * factor, MIN_DISTANCE, MAX_DISTANCE);
      },
      zoomIn() {
        view.distance = THREE.MathUtils.clamp(view.distance * 0.88, MIN_DISTANCE, MAX_DISTANCE);
      },
      zoomOut() {
        view.distance = THREE.MathUtils.clamp(view.distance * 1.12, MIN_DISTANCE, MAX_DISTANCE);
      },
      resetView() {
        view.theta = HOME_THETA;
        view.phi = HOME_PHI;
        view.distance = BASE_DISTANCE;
      },
    };

    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onUp);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, [apiRef, gl, liveState]);

  useFrame((state, dt) => {
    const view = spherical.current;
    const live = liveState.current;
    if (!reducedMotion && !view.dragging) {
      if (live === "LISTENING") view.theta += dt * 0.42;
      else if (live === "SPEAKING") view.theta += dt * 0.7;
      else if (live === "THINKING" || live === "ACTING" || live === "PLANNING") view.theta += dt * 0.22;
    }
    const t = state.clock.elapsedTime;
    const sway = reducedMotion || view.dragging ? 0 : 1;
    const theta = view.theta + Math.sin(t * 0.22) * 0.045 * sway;
    const phi = view.phi + Math.sin(t * 0.31 + 1.7) * 0.028 * sway;
    camera.position.set(
      view.distance * Math.sin(theta) * Math.cos(phi),
      view.distance * Math.sin(phi),
      view.distance * Math.cos(theta) * Math.cos(phi),
    );
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function Nucleus({
  drive,
  reducedMotion,
}: {
  drive: DriveRef;
  reducedMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const mat = useRef<PlasmaCoreMaterialImpl>(null);
  const halo = useRef<THREE.Mesh>(null);
  const innerLight = useRef<THREE.PointLight>(null);

  useFrame((state, dt) => {
    if (!group.current || !core.current) return;
    const d = drive.current;
    const t = state.clock.elapsedTime;
    const breath = reducedMotion ? 0 : Math.sin(t * 1.35) * 0.028;
    const speak = reducedMotion ? 0 : Math.sin(t * 8.2) * 0.06 * d.voice;
    const listen = reducedMotion ? 0 : -d.focus * 0.05;
    const flare = 1 + d.win * 0.12;
    group.current.scale.setScalar(d.scale * flare * (1 + breath + speak + listen));

    const material = mat.current;
    if (material) {
      material.uTime = reducedMotion ? 0 : t;
      material.uEnergy = d.energy;
      material.uFocus = d.focus;
      material.uVoice = d.voice;
      material.uChurn = d.churn;
      material.uAlarm = d.alarm;
      material.uWin = d.win;
      material.uReduced = reducedMotion ? 1 : 0;
    }

    if (!reducedMotion) {
      core.current.rotation.y += dt * (0.18 + d.energy * 0.35 + d.churn * 0.55);
      core.current.rotation.x += dt * (0.06 + d.focus * 0.12);
    }
    if (innerLight.current) {
      innerLight.current.intensity = 9 + d.energy * 14 + d.voice * 6 + d.focus * 4;
    }
    if (halo.current) {
      const pulse = 1 + Math.sin(t * (1.6 + d.energy * 3.2)) * (0.04 + d.focus * 0.05);
      halo.current.scale.setScalar(pulse);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = 0.08 + d.energy * 0.08 + d.voice * 0.06;
    }
  });

  return (
    <group ref={group}>
      <pointLight ref={innerLight} position={[0, 0, 0]} color="#ff1a00" intensity={12} distance={3.4} decay={2} />
      <mesh ref={core}>
        <sphereGeometry args={[0.55, 96, 64]} />
        <plasmaCoreMaterial ref={mat} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.92, 64, 48]} />
        <MeshTransmissionMaterial
          backside
          samples={10}
          resolution={512}
          transmission={0.96}
          roughness={0.11}
          thickness={0.72}
          ior={1.35}
          chromaticAberration={0.18}
          anisotropicBlur={0.22}
          distortion={0.18}
          distortionScale={0.22}
          temporalDistortion={0.08}
          color="#210e0b"
          attenuationColor="#ff3333"
          attenuationDistance={0.55}
        />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[1.12, 32, 24]} />
        <meshBasicMaterial
          color={hexColor(BLOOD)}
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function Bands({ drive, reducedMotion }: { drive: DriveRef; reducedMotion: boolean }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  useFrame((state, dt) => {
    const d = drive.current;
    if (group.current) {
      const swell = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 4.2) * 0.04 * d.voice;
      group.current.scale.setScalar(1 + d.voice * 0.08 + swell);
    }
    if (reducedMotion) return;
    const speed = 0.32 + d.energy * 0.55 + d.focus * 0.85 + d.churn * 1.15;
    if (a.current) a.current.rotation.z += dt * speed;
    if (b.current) b.current.rotation.z -= dt * speed * 0.72;
    if (c.current) c.current.rotation.y += dt * (speed * 0.45);
  });

  return (
    <group ref={group}>
      <mesh ref={a} rotation={[0.52, 0.2, 0.84]}>
        <torusGeometry args={[2.42, 0.018, 8, 160, Math.PI * 1.55]} />
        <meshBasicMaterial color={hexColor(BLOOD)} transparent opacity={0.42} toneMapped={false} />
      </mesh>
      <mesh ref={b} rotation={[-0.66, 0.42, -0.28]}>
        <torusGeometry args={[2.78, 0.014, 8, 160, Math.PI * 1.15]} />
        <meshBasicMaterial color={hexColor(CORAL)} transparent opacity={0.28} toneMapped={false} />
      </mesh>
      <mesh ref={c} rotation={[1.12, -0.36, 0.4]}>
        <torusGeometry args={[3.12, 0.01, 8, 140, Math.PI * 0.78]} />
        <meshBasicMaterial color={hexColor(CORAL)} transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function Satellite({ drive, reducedMotion }: { drive: DriveRef; reducedMotion: boolean }) {
  const dot = useRef<THREE.Mesh>(null);
  const angle = useRef(1.2);

  useFrame((state, dt) => {
    if (!dot.current) return;
    const d = drive.current;
    const t = state.clock.elapsedTime;
    if (!reducedMotion) angle.current += dt * (0.55 + d.focus * 1.4 + d.energy * 0.4);
    const a = angle.current;
    dot.current.position.set(Math.cos(a) * 2.42, Math.sin(a) * 0.22, Math.sin(a) * 2.42);
    const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 7.1) * 0.45 * d.focus;
    dot.current.scale.setScalar(pulse);
    const glint = 1.2 + Math.max(0, Math.sin(a)) * 2.1 + d.focus * 1.2 + d.win * 0.8;
    (dot.current.material as THREE.MeshBasicMaterial).color.setRGB(glint, glint * 0.1, glint * 0.04);
  });

  return (
    <mesh ref={dot}>
      <sphereGeometry args={[0.05, 12, 12]} />
      <meshBasicMaterial color={[2.4, 0.18, 0.08]} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

function Motes({ drive, reducedMotion }: { drive: DriveRef; reducedMotion: boolean }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 1.7 + Math.pow(Math.random(), 1.5) * 2.0;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.7;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    if (reducedMotion || !points.current) return;
    points.current.rotation.y += dt * (0.08 + drive.current.energy * 0.12);
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color={hexColor(BLOOD)}
        size={0.028}
        transparent
        opacity={0.22}
        sizeAttenuation
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

function StateDriver({
  liveState,
  capturing,
  drive,
  reducedMotion,
}: {
  liveState: MutableRefObject<OrbState>;
  capturing: MutableRefObject<boolean>;
  drive: DriveRef;
  reducedMotion: boolean;
}) {
  useFrame((_, dt) => {
    const next = liveState.current;
    const d = drive.current;
    const focusTarget = next === "LISTENING" || capturing.current ? 1 : 0;
    const voiceTarget = next === "SPEAKING" ? 1 : 0;
    const churnTarget =
      next === "THINKING" || next === "PLANNING" || next === "ACTING" || next === "VERIFYING" ? 1 : 0;
    const alarmTarget = next === "ERROR" ? 1 : 0;
    const winTarget = next === "SUCCESS" ? 1 : 0;
    const energyBoost = capturing.current ? 0.12 : 0;
    if (reducedMotion) {
      d.energy = STATE_ENERGY[next] + energyBoost;
      d.scale = STATE_SCALE[next];
      d.focus = focusTarget;
      d.voice = voiceTarget;
      d.churn = churnTarget;
      d.alarm = alarmTarget;
      d.win = winTarget;
      return;
    }
    d.energy = THREE.MathUtils.damp(d.energy, STATE_ENERGY[next] + energyBoost, 8, dt);
    d.scale = THREE.MathUtils.damp(d.scale, STATE_SCALE[next], 6, dt);
    d.focus = THREE.MathUtils.damp(d.focus, focusTarget, 7, dt);
    d.voice = THREE.MathUtils.damp(d.voice, voiceTarget, 6, dt);
    d.churn = THREE.MathUtils.damp(d.churn, churnTarget, 5, dt);
    d.alarm = THREE.MathUtils.damp(d.alarm, alarmTarget, 10, dt);
    d.win = THREE.MathUtils.damp(d.win, winTarget, 8, dt);
  });
  return null;
}

function Post({
  drive,
  reducedMotion,
  error,
}: {
  drive: DriveRef;
  reducedMotion: boolean;
  error: boolean;
}) {
  const ca = useRef<ChromaticAberrationEffect>(null);

  useFrame(() => {
    const effect = ca.current;
    if (!effect) return;
    const extra = 0.0006 + drive.current.focus * 0.0012 + drive.current.voice * 0.0016 + drive.current.alarm * 0.008;
    effect.offset.set(extra, extra * 0.5);
  });

  if (reducedMotion) return null;

  return (
    <EffectComposer enableNormalPass={false} multisampling={0}>
      <Bloom intensity={1.55} luminanceThreshold={0.9} luminanceSmoothing={0.22} mipmapBlur radius={0.65} />
      <ChromaticAberration ref={ca} offset={[0.0008, 0.0004]} />
      <Vignette darkness={0.55} offset={0.28} />
      {error ? (
        <Glitch
          delay={new THREE.Vector2(0.4, 0.9)}
          duration={new THREE.Vector2(0.08, 0.18)}
          strength={new THREE.Vector2(0.08, 0.22)}
          mode={GlitchMode.SPORADIC}
        />
      ) : null}
    </EffectComposer>
  );
}

export default function LyraScene({ state, voiceCapturing, reducedMotion, apiRef }: SceneProps) {
  const liveState = useRef<OrbState>(state);
  liveState.current = state;
  const capturing = useRef(voiceCapturing);
  capturing.current = voiceCapturing;
  const drive = useRef<Drive>({
    energy: STATE_ENERGY[state],
    scale: STATE_SCALE[state],
    focus: state === "LISTENING" ? 1 : 0,
    voice: state === "SPEAKING" ? 1 : 0,
    churn: 0,
    alarm: state === "ERROR" ? 1 : 0,
    win: state === "SUCCESS" ? 1 : 0,
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[2.2, 2.4, 3.2]} intensity={12} color="#ff1a00" />
      <pointLight position={[-2.8, -1.2, 2.0]} intensity={4.5} color="#ffb4a8" />
      <CameraRig reducedMotion={reducedMotion} apiRef={apiRef} liveState={liveState} />
      <StateDriver liveState={liveState} capturing={capturing} drive={drive} reducedMotion={reducedMotion} />
      <Stars radius={80} depth={50} count={220} factor={1.15} saturation={0} fade speed={reducedMotion ? 0 : 0.12} />
      <Nucleus drive={drive} reducedMotion={reducedMotion} />
      <Bands drive={drive} reducedMotion={reducedMotion} />
      <Satellite drive={drive} reducedMotion={reducedMotion} />
      <Motes drive={drive} reducedMotion={reducedMotion} />
      <Sparkles count={16} scale={3.6} size={1.6} speed={reducedMotion ? 0 : 0.28} color="#ff3333" opacity={0.32} />
      <Post drive={drive} reducedMotion={reducedMotion} error={state === "ERROR"} />
    </>
  );
}
