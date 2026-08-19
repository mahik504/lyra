"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createLyraOrb, type LyraOrbApi } from "@/lib/orb/createLyraOrb";
import type { OrbState } from "@/lib/lyra/state";

interface LyraOrbProps {
  state?: OrbState;
}

export default function LyraOrb({ state = "STANDBY" }: LyraOrbProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<LyraOrbApi | null>(null);
  const [label, setLabel] = useState(state);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const scene = createLyraOrb(container);
    sceneRef.current = scene;
    scene.setState(state);
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
    // Scene mounts once; state is applied in the next effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.setState(state);
    setLabel(state);
  }, [state]);

  const onKey = useCallback((event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
      return;
    }
    switch (event.key) {
      case "+":
      case "=":
        sceneRef.current?.zoomIn();
        break;
      case "-":
      case "_":
        sceneRef.current?.zoomOut();
        break;
      case "r":
      case "R":
        sceneRef.current?.resetView();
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
    <>
      <div ref={containerRef} className="orb-root" />
      <div className="overlay-vignette" />
      <div className="overlay-grid" />

      <div className="hud hud-title">
        LYRA
        <span className="hud-title-sub">operator</span>
      </div>

      <div className="hud hud-state" aria-live="polite">
        {label}
      </div>

      <div className="hud hud-hint">
        <div>
          <span className="key">DRAG</span> orbit
          <span className="key">SCROLL</span> zoom
          <span className="key">O</span> brain
        </div>
        <div>
          <span className="key">R</span> reset
          <span className="key">+/−</span> zoom
        </div>
      </div>

      <div className="hud hud-controls">
        <div className="hud-row">
          <button type="button" className="hud-btn" onClick={() => sceneRef.current?.zoomIn()} aria-label="Zoom in">
            +
          </button>
          <button type="button" className="hud-btn" onClick={() => sceneRef.current?.zoomOut()} aria-label="Zoom out">
            −
          </button>
          <button type="button" className="hud-btn" onClick={() => sceneRef.current?.resetView()}>
            RESET
          </button>
        </div>
      </div>
    </>
  );
}
