"use client";

import type { OrbState } from "@/lib/lyra/state";

function pillFor(state: OrbState): string {
  switch (state) {
    case "LISTENING":
      return "LISTENING";
    case "THINKING":
    case "PLANNING":
    case "ACTING":
      return "PROCESSING";
    case "SPEAKING":
      return "SPEAKING";
    default:
      return "STANDBY";
  }
}

interface TopBarProps {
  orbState: OrbState;
  brainReady: boolean;
  brainOnline: boolean;
}

export default function TopBar({ orbState, brainReady, brainOnline }: TopBarProps) {
  const pill = pillFor(orbState);
  const live = pill !== "STANDBY";
  const brain = !brainReady ? "BRAIN · …" : brainOnline ? "BRAIN · READY" : "BRAIN · STANDBY";

  return (
    <header className="desk-top">
      <div className="desk-wordmark">LYRA LOCAL OPERATOR</div>
      <div className={`desk-pill ${live ? "is-live" : "is-idle"}`} aria-live="polite">
        <span className="desk-pill-dot" aria-hidden="true" />
        {pill}
      </div>
      <div className="desk-top-trail">
        <span className={`desk-brain ${brainOnline ? "is-online" : ""}`}>{brain}</span>
      </div>
    </header>
  );
}
