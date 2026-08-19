"use client";

import type { MutableRefObject } from "react";
import { Canvas } from "@react-three/fiber";
import type { LyraOrbApi } from "@/lib/orb/api";
import type { OrbState } from "@/lib/lyra/state";
import LyraScene from "./LyraScene";

interface LyraCanvasProps {
  state: OrbState;
  reducedMotion: boolean;
  apiRef: MutableRefObject<LyraOrbApi | null>;
}

export default function LyraCanvas({ state, reducedMotion, apiRef }: LyraCanvasProps) {
  return (
    <Canvas
      className="orb-canvas"
      dpr={[1, 2]}
      flat
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      camera={{ fov: 36, near: 0.1, far: 140, position: [0, 0.9, 4.35] }}
    >
      <LyraScene state={state} reducedMotion={reducedMotion} apiRef={apiRef} />
    </Canvas>
  );
}
