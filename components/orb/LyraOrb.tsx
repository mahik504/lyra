"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LyraOrbApi } from "@/lib/orb/api";
import { ROTATE_STEP } from "@/lib/orb/config";
import type { OrbState } from "@/lib/lyra/state";

const LyraCanvas = dynamic(() => import("./LyraCanvas"), { ssr: false });

interface LyraOrbProps {
  state?: OrbState;
  voiceCapturing?: boolean;
}

export default function LyraOrb({ state = "STANDBY", voiceCapturing = false }: LyraOrbProps) {
  const apiRef = useRef<LyraOrbApi | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    apiRef.current?.setState(state);
  }, [state]);

  const onKey = useCallback((event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
      return;
    }
    switch (event.key) {
      case "+":
      case "=":
        apiRef.current?.zoomIn();
        break;
      case "-":
      case "_":
        apiRef.current?.zoomOut();
        break;
      case "r":
      case "R":
        apiRef.current?.resetView();
        break;
      case "ArrowLeft":
        event.preventDefault();
        apiRef.current?.rotateBy(ROTATE_STEP, 0);
        break;
      case "ArrowRight":
        event.preventDefault();
        apiRef.current?.rotateBy(-ROTATE_STEP, 0);
        break;
      case "ArrowUp":
        event.preventDefault();
        apiRef.current?.rotateBy(0, ROTATE_STEP);
        break;
      case "ArrowDown":
        event.preventDefault();
        apiRef.current?.rotateBy(0, -ROTATE_STEP);
        break;
      default:
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  return (
    <div className="orb-root">
      <LyraCanvas state={state} voiceCapturing={voiceCapturing} reducedMotion={reducedMotion} apiRef={apiRef} />
    </div>
  );
}
