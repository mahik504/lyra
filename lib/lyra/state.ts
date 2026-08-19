export const ORB_STATES = [
  "STANDBY",
  "LISTENING",
  "THINKING",
  "PLANNING",
  "WAITING_FOR_APPROVAL",
  "ACTING",
  "VERIFYING",
  "SPEAKING",
  "SUCCESS",
  "ERROR",
  "CANCELLED",
  "DEGRADED",
] as const;

export type OrbState = (typeof ORB_STATES)[number];

export const TASK_STATES = [
  "RECEIVED",
  "UNDERSTANDING",
  "CONTEXTUALIZING",
  "PLANNING",
  "WAITING_FOR_APPROVAL",
  "EXECUTING",
  "VERIFYING",
  "COMPLETED",
  "PARTIAL_SUCCESS",
  "FAILED",
  "CANCELLED",
  "UNKNOWN",
] as const;

export type TaskState = (typeof TASK_STATES)[number];

export const PALETTE = {
  void: 0x050609,
  abyss: 0x210e0b,
  panel: 0x1a0505,
  blood: 0xff0000,
  coral: 0xffb4a8,
  type: 0xffdad4,
  success: 0x75f6b2,
  warning: 0xffc857,
  error: 0xff5c7a,
} as const;

export function orbColorForState(state: OrbState): number {
  switch (state) {
    case "SUCCESS":
      return PALETTE.success;
    case "ERROR":
      return PALETTE.error;
    case "WAITING_FOR_APPROVAL":
      return PALETTE.warning;
    case "DEGRADED":
    case "CANCELLED":
      return PALETTE.coral;
    case "LISTENING":
    case "SPEAKING":
      return 0xff3333;
    case "THINKING":
    case "PLANNING":
    case "ACTING":
      return PALETTE.blood;
    default:
      return PALETTE.blood;
  }
}
