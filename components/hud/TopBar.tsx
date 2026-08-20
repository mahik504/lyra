"use client";

import Link from "next/link";
import type { ActivityState, OperatorMode } from "@/lib/lyra/session";
import type { OrbState } from "@/lib/lyra/state";

function pillFor(orb: OrbState, activity: ActivityState): string {
  switch (orb) {
    case "LISTENING":
      return "LISTENING";
    case "SPEAKING":
      return "SPEAKING";
    case "THINKING":
    case "PLANNING":
    case "ACTING":
      return activity === "STANDBY" ? "WORKING" : activity;
    default:
      return activity === "STANDBY" ? "STANDBY" : activity;
  }
}

interface TopBarProps {
  orbState: OrbState;
  activity: ActivityState;
  mode: OperatorMode;
  onMode: (mode: OperatorMode) => void;
  brainReady: boolean;
  brainOnline: boolean;
}

export default function TopBar({ orbState, activity, mode, onMode, brainReady, brainOnline }: TopBarProps) {
  const pill = pillFor(orbState, activity);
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
        <div className="desk-mode" role="group" aria-label="Operator mode">
          <button type="button" className={mode === "daily" ? "is-on" : ""} onClick={() => onMode("daily")}>
            DAILY
          </button>
          <button type="button" className={mode === "complex" ? "is-on" : ""} onClick={() => onMode("complex")}>
            COMPLEX
          </button>
        </div>
        <span className={`desk-brain ${brainOnline ? "is-online" : ""}`}>{brain}</span>
        <Link href="/settings" className="desk-settings-link">
          SETTINGS
        </Link>
      </div>
    </header>
  );
}
