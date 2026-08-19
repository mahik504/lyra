import type { OrbState } from "@/lib/lyra/state";

export interface LyraOrbApi {
  setState(state: OrbState): void;
  rotateBy(deltaTheta: number, deltaPhi: number): void;
  zoomBy(factor: number): void;
  zoomIn(): void;
  zoomOut(): void;
  resetView(): void;
}
