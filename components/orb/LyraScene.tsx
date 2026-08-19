"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Stars } from "@react-three/drei";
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
  TYPE,
} from "@/lib/orb/config";
import { orbColorForState, type OrbState } from "@/lib/lyra/state";

interface SceneProps {
  state: OrbState;
  reducedMotion: boolean;
  apiRef: MutableRefObject<LyraOrbApi | null>;
}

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
      view.distance = THREE.MathUtils.clamp(view.distance + event.deltaY * 0.008, MIN_DISTANCE, MAX_DISTANCE);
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

  useFrame((state) => {
    const view = spherical.current;
    const t = state.clock.elapsedTime;
    const sway = reducedMotion || view.dragging ? 0 : 1;
    const theta = view.theta + Math.sin(t * 0.1) * 0.02 * sway;
    const phi = view.phi + Math.sin(t * 0.13 + 1.7) * 0.012 * sway;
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
  energy,
  scale,
  accent,
  reducedMotion,
}: {
  energy: MutableRefObject<number>;
  scale: MutableRefObject<number>;
  accent: string;
  reducedMotion: boolean;
}) {
  const core = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.scale.setScalar(scale.current);
    if (reducedMotion || !core.current) return;
    core.current.rotation.y += dt * (0.22 + energy.current * 0.55);
    core.current.rotation.x += dt * (0.06 + energy.current * 0.08);
    if (glow.current) {
      const pulse = 1 + Math.sin(performance.now() * 0.004 * (0.6 + energy.current)) * 0.04 * energy.current;
      glow.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshBasicMaterial color={[2.4, 0.12, 0.06]} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.12, 64, 48]} />
        <meshBasicMaterial color="#140404" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <mesh ref={glow}>
        <sphereGeometry args={[1.28, 48, 32]} />
        <meshBasicMaterial color={accent} transparent opacity={0.22} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Shells({ energy, reducedMotion }: { energy: MutableRefObject<number>; reducedMotion: boolean }) {
  const inner = useRef<THREE.Mesh>(null);
  const outer = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (reducedMotion) return;
    if (inner.current) {
      inner.current.rotation.y -= dt * (0.12 + energy.current * 0.18);
      inner.current.rotation.x += dt * 0.04;
    }
    if (outer.current) outer.current.rotation.y += dt * (0.07 + energy.current * 0.1);
  });

  return (
    <group>
      <mesh ref={inner}>
        <icosahedronGeometry args={[1.58, 2]} />
        <meshBasicMaterial color={hexColor(BLOOD)} wireframe transparent opacity={0.78} toneMapped={false} />
      </mesh>
      <mesh ref={outer}>
        <icosahedronGeometry args={[2.08, 1]} />
        <meshBasicMaterial color={hexColor(CORAL)} wireframe transparent opacity={0.42} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Bands({ energy, reducedMotion }: { energy: MutableRefObject<number>; reducedMotion: boolean }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (reducedMotion) return;
    if (a.current) a.current.rotation.z += dt * (0.1 + energy.current * 0.2);
    if (b.current) b.current.rotation.z -= dt * (0.08 + energy.current * 0.16);
    if (c.current) c.current.rotation.y += dt * (0.06 + energy.current * 0.1);
  });

  return (
    <group>
      <mesh ref={a} rotation={[0.52, 0.2, 0.84]}>
        <torusGeometry args={[2.42, 0.014, 8, 160, Math.PI * 1.55]} />
        <meshBasicMaterial color={hexColor(BLOOD)} transparent opacity={0.7} toneMapped={false} />
      </mesh>
      <mesh ref={b} rotation={[-0.66, 0.42, -0.28]}>
        <torusGeometry args={[2.78, 0.011, 8, 160, Math.PI * 1.15]} />
        <meshBasicMaterial color={hexColor(CORAL)} transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <mesh ref={c} rotation={[1.12, -0.36, 0.4]}>
        <torusGeometry args={[3.12, 0.008, 8, 140, Math.PI * 0.78]} />
        <meshBasicMaterial color={hexColor(TYPE)} transparent opacity={0.28} toneMapped={false} />
      </mesh>
    </group>
  );
}

function SignalRing({ energy, reducedMotion }: { energy: MutableRefObject<number>; reducedMotion: boolean }) {
  const glint = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!glint.current) return;
    const t = reducedMotion ? 1.2 : state.clock.elapsedTime * (0.22 + energy.current * 0.35);
    glint.current.position.set(Math.cos(t) * 3.42, 0, Math.sin(t) * 3.42);
  });

  return (
    <group rotation={[1.42, 0.08, 0.12]}>
      <mesh>
        <torusGeometry args={[3.42, 0.008, 8, 180]} />
        <meshBasicMaterial color={hexColor(BLOOD)} transparent opacity={0.28} toneMapped={false} />
      </mesh>
      <mesh ref={glint}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={[2.8, 0.2, 0.08]} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Motes({ energy, reducedMotion }: { energy: MutableRefObject<number>; reducedMotion: boolean }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const count = 520;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 2.35 + Math.pow(Math.random(), 1.7) * 2.2;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.48;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useFrame((_, dt) => {
    if (reducedMotion || !points.current) return;
    points.current.rotation.y += dt * (0.05 + energy.current * 0.08);
  });

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color={hexColor(BLOOD)}
        size={0.03}
        transparent
        opacity={0.62}
        sizeAttenuation
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

function EnergyDriver({
  liveState,
  energy,
  scale,
  reducedMotion,
}: {
  liveState: MutableRefObject<OrbState>;
  energy: MutableRefObject<number>;
  scale: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  useFrame((_, dt) => {
    const next = liveState.current;
    const energyTarget = STATE_ENERGY[next];
    const scaleTarget = STATE_SCALE[next];
    if (reducedMotion) {
      energy.current = energyTarget;
      scale.current = scaleTarget;
      return;
    }
    energy.current = THREE.MathUtils.damp(energy.current, energyTarget, 8, dt);
    scale.current = THREE.MathUtils.damp(scale.current, scaleTarget, 6, dt);
  });
  return null;
}

export default function LyraScene({ state, reducedMotion, apiRef }: SceneProps) {
  const liveState = useRef<OrbState>(state);
  liveState.current = state;
  const energy = useRef(STATE_ENERGY[state]);
  const scale = useRef(STATE_SCALE[state]);
  const accent = hexColor(orbColorForState(state));

  return (
    <>
      <CameraRig reducedMotion={reducedMotion} apiRef={apiRef} liveState={liveState} />
      <EnergyDriver liveState={liveState} energy={energy} scale={scale} reducedMotion={reducedMotion} />
      <Stars radius={80} depth={50} count={280} factor={1.4} saturation={0} fade speed={reducedMotion ? 0 : 0.08} />
      <Nucleus energy={energy} scale={scale} accent={accent} reducedMotion={reducedMotion} />
      <Shells energy={energy} reducedMotion={reducedMotion} />
      <Bands energy={energy} reducedMotion={reducedMotion} />
      <SignalRing energy={energy} reducedMotion={reducedMotion} />
      <Motes energy={energy} reducedMotion={reducedMotion} />
      {!reducedMotion && (
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom intensity={0.82} luminanceThreshold={0.28} luminanceSmoothing={0.38} mipmapBlur />
        </EffectComposer>
      )}
    </>
  );
}
