"use client";

import { useEffect, useState } from "react";
import { useLyra } from "@/components/lyra/LyraProvider";
import type { ReadyPayload } from "@/lib/lyra/readyTypes";

const EMPTY: ReadyPayload = {
  brain: false,
  model: false,
  modelId: null,
  modelProbe: "unconfigured",
  voice: { flag: false, cloudStt: false, cloudTts: false },
  web: "search",
  github: "public",
  mcp: false,
  device: false,
  ledger: "json",
};

function chip(label: string, live: boolean, status: string) {
  return (
    <span className={`hud-ready-item ${live ? "is-live" : "is-ghost"}`}>
      <span className={`hud-operator-dot ${live ? "is-online" : "is-offline"}`} />
      {label} · {status}
    </span>
  );
}

export default function ReadinessStrip() {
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

  const modelStatus =
    ready.modelProbe === "live"
      ? ready.modelId ?? "LIVE"
      : ready.modelProbe === "offline"
        ? "OFFLINE"
        : "UNCONFIGURED";

  return (
    <div className="hud hud-readiness" aria-label="Runtime readiness">
      {chip("MODEL", ready.model, modelStatus)}
      <span className={`hud-ready-item ${voiceReady ? "is-live" : "is-ghost"}`}>
        <span className={`hud-operator-dot ${voiceReady ? "is-online" : "is-offline"}`} />
        {voiceHint}
      </span>
      {chip("WEB", true, ready.web === "brave" ? "BRAVE" : "SEARCH")}
      {chip("GITHUB", true, ready.github === "token" ? "TOKEN" : "PUBLIC")}
      {ready.mcp ? chip("MCP", true, "HTTP") : null}
    </div>
  );
}
