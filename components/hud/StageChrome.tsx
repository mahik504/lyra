"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { TelemetryPayload } from "@/lib/lyra/telemetry";

const EMPTY: TelemetryPayload = {
  hostname: "",
  platform: "",
  arch: "",
  cpuCount: 0,
  cpuUsedPct: null,
  memUsedPct: null,
  llmPingMs: null,
  modelId: null,
  modelLive: false,
  gpu: null,
};

export default function StageChrome() {
  const [tel, setTel] = useState<TelemetryPayload>(EMPTY);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetch("/api/lyra/telemetry")
        .then((res) => (res.ok ? res.json() : EMPTY))
        .then((data: TelemetryPayload) => {
          if (!cancelled) setTel(data);
        })
        .catch(() => {
          if (!cancelled) setTel(EMPTY);
        });
    };
    load();
    const timer = window.setInterval(load, 8000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const host = tel.hostname || "…";
  const mem = tel.memUsedPct != null ? `MEM ${tel.memUsedPct}%` : "MEM · —";
  const cpu = tel.cpuUsedPct != null ? `CPU ${tel.cpuUsedPct}%` : `CPU ×${tel.cpuCount || "—"}`;
  const ping = tel.modelLive && tel.llmPingMs != null ? `LLM ${tel.llmPingMs}ms` : "LLM · OFFLINE";
  const model = tel.modelLive && tel.modelId ? tel.modelId : null;

  return (
    <>
      <div className="desk-scanline" aria-hidden="true" />
      <div className="desk-noise" aria-hidden="true" />
      <div className="desk-edge-ticks" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span className="is-pulse" />
        <span />
        <span />
      </div>
      <div className="desk-stage" aria-hidden="true">
        <div className="desk-stage-ring">
          <span className="desk-stage-dotted" />
          <span className="desk-cross is-h" />
          <span className="desk-cross is-v" />
          <span className="desk-bracket desk-bracket-out tl" />
          <span className="desk-bracket desk-bracket-out tr" />
          <span className="desk-bracket desk-bracket-out bl" />
          <span className="desk-bracket desk-bracket-out br" />
          <span className="desk-bracket desk-bracket-in tl" />
          <span className="desk-bracket desk-bracket-in tr" />
          <span className="desk-bracket desk-bracket-in bl" />
          <span className="desk-bracket desk-bracket-in br" />
          <span className="desk-mid top" />
          <span className="desk-mid bottom" />
          <span className="desk-mid left" />
          <span className="desk-mid right" />
          <div className="desk-sim-readout top-left">
            <div>{host}</div>
            <div>
              {cpu} · {mem}
            </div>
            {tel.gpu ? (
              <div>
                GPU {tel.gpu.name}
                {tel.gpu.utilPct != null ? ` · ${tel.gpu.utilPct}%` : ""}
              </div>
            ) : null}
          </div>
          <div className="desk-sim-readout bottom-right">
            <div>{ping}</div>
            {model ? <div>{model}</div> : null}
          </div>
        </div>
      </div>
      <footer className="desk-foot">
        <div className="desk-keys">
          DRAG: ORBIT | SCROLL: ZOOM | R: RESET | O: RAIL | H: CHAT | /: TYPE | HOLD SPACE: TALK | ESC: STOP
        </div>
        <div className="desk-foot-links">
          <span className={tel.modelLive ? "is-active" : ""}>
            TELEMETRY · {tel.modelLive ? "LIVE" : "LOCAL"}
            {tel.modelLive ? <i /> : null}
          </span>
          <Link href="/settings" className="desk-foot-link">
            SETTINGS
          </Link>
        </div>
      </footer>
    </>
  );
}
