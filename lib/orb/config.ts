import { PALETTE, type OrbState } from "@/lib/lyra/state";

export const BASE_DISTANCE = 4.85;
export const MIN_DISTANCE = 2.7;
export const MAX_DISTANCE = 9.5;
export const HOME_THETA = 0.18;
export const HOME_PHI = 0.22;
export const ROTATE_STEP = 0.09;

export const BLOOD = PALETTE.blood;
export const CORAL = PALETTE.coral;
export const TYPE = PALETTE.type;

/** STANDBY stays quiet. DEMO drives LISTENING / THINKING / SPEAKING. */
export const STATE_ENERGY: Record<OrbState, number> = {
  STANDBY: 0.38,
  LISTENING: 0.62,
  THINKING: 0.95,
  PLANNING: 0.72,
  WAITING_FOR_APPROVAL: 0.4,
  ACTING: 0.78,
  VERIFYING: 0.6,
  SPEAKING: 0.78,
  SUCCESS: 0.5,
  ERROR: 0.62,
  CANCELLED: 0.24,
  DEGRADED: 0.3,
};

export const STATE_SCALE: Record<OrbState, number> = {
  STANDBY: 1,
  LISTENING: 1.08,
  THINKING: 1.14,
  PLANNING: 1.06,
  WAITING_FOR_APPROVAL: 1.02,
  ACTING: 1.1,
  VERIFYING: 1.04,
  SPEAKING: 1.12,
  SUCCESS: 1.05,
  ERROR: 0.98,
  CANCELLED: 0.96,
  DEGRADED: 0.97,
};
