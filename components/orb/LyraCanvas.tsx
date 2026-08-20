"use client";

import type { MutableRefObject } from "react";
import { Canvas } from "@react-three/fiber";
import type { LyraOrbApi } from "@/lib/orb/api";
import type { OrbState } from "@/lib/lyra/state";
import LyraScene from "./LyraScene";

interface LyraCanvasProps {
  state: OrbState;
  voiceCapturing: boolean;
  reducedMotion: boolean;
  apiRef: MutableRefObject<LyraOrbApi | null>;
}

export default function LyraCanvas({ state, voiceCapturing, reducedMotion, apiRef }: LyraCanvasProps) {
  return (
    <Canvas
      className="orb-canvas"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      camera={{ fov: 38, near: 0.1, far: 140, position: [0.84, 1.05, 4.61] }}
    >
      <LyraScene state={state} voiceCapturing={voiceCapturing} reducedMotion={reducedMotion} apiRef={apiRef} />
    </Canvas>
  );
}
