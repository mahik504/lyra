"use client";

import { useEffect, useState } from "react";
import { useLyra } from "@/components/lyra/LyraProvider";
import type { ReadyPayload } from "@/lib/lyra/readyTypes";

const EMPTY: ReadyPayload = {
  brain: false,
  model: false,
  voice: { flag: false, cloudStt: false, cloudTts: false },
  web: false,
  github: false,
  mcp: false,
  device: false,
  ledger: "json",
};

interface ReadinessStripProps {
  brainOnline: boolean;
  brainReady: boolean;
}

function chip(label: string, live: boolean) {
  return (
    <span className={`hud-ready-item ${live ? "is-live" : "is-ghost"}`}>
      <span className={`hud-operator-dot ${live ? "is-online" : "is-offline"}`} />
      {label} · {live ? "READY" : "UNAVAILABLE"}
    </span>
  );
}

export default function ReadinessStrip({ brainOnline, brainReady }: ReadinessStripProps) {
  const { voiceReady, voiceHint } = useLyra();
  const [ready, setReady] = useState<ReadyPayload>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/lyra/ready")
      .then((res) => (res.ok ? res.json() : EMPTY))
      .then((data: ReadyPayload) => {
        if (!cancelled) setReady(data);
      })
      .catch(() => {
        if (!cancelled) setReady(EMPTY);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const brainLabel = !brainReady ? "BRAIN · …" : brainOnline ? "BRAIN · READY" : "BRAIN · STANDBY";

  return (
    <div className="hud hud-readiness" aria-label="Runtime readiness">
      <span className={`hud-ready-item ${brainReady && brainOnline ? "is-live" : "is-ghost"}`}>
        <span className={`hud-operator-dot ${!brainReady ? "is-pending" : brainOnline ? "is-online" : "is-offline"}`} />
        {brainLabel}
      </span>
      {chip("MODEL", ready.model)}
      <span className={`hud-ready-item ${voiceReady ? "is-live" : "is-ghost"}`}>
        <span className={`hud-operator-dot ${voiceReady ? "is-online" : "is-offline"}`} />
        {voiceHint}
      </span>
      <span className="hud-ready-item is-ghost">
        <span className="hud-operator-dot is-offline" />
        CAMERA · UNAVAILABLE
      </span>
      {chip("WEB", ready.web)}
      {chip("GITHUB", ready.github)}
      {chip("MCP", ready.mcp)}
      {chip("DEVICE", ready.device)}
    </div>
  );
}
