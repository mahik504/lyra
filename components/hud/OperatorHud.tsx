"use client";

import { useCallback, useEffect, useState } from "react";
import { EMPTY_CONTEXT, type OperatorContext } from "@/lib/orchestra/types";

export default function OperatorHud() {
  const [open, setOpen] = useState(true);
  const [context, setContext] = useState<OperatorContext>(EMPTY_CONTEXT);
  const [ready, setReady] = useState(false);

  const toggle = useCallback(() => {
    setOpen((value) => !value);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/operator")
      .then((res) => (res.ok ? res.json() : EMPTY_CONTEXT))
      .then((data: OperatorContext) => {
        if (cancelled) return;
        setContext(data);
        setReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setContext(EMPTY_CONTEXT);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "o" && event.key !== "O") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      event.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const online = context.status === "online";
  const chip = !ready ? "BRAIN · …" : `BRAIN · ${online ? "READY" : "STANDBY"}`;
  const vaultOffline = ready && !online;

  return (
    <aside className="hud hud-operator">
      <button
        type="button"
        className="hud-operator-chip"
        aria-expanded={open}
        aria-controls="lyra-operator-panel"
        onClick={toggle}
      >
        {chip}
      </button>

      {open && (
        <div id="lyra-operator-panel" className="hud-operator-panel">
          <div className="hud-operator-block">
            <div className="hud-operator-k">FOCUS</div>
            <div className="hud-operator-v">{ready ? (context.focus ?? "—") : "…"}</div>
          </div>

          <div className="hud-operator-block">
            <div className="hud-operator-k">PROJECTS</div>
            {vaultOffline ? (
              <div className="hud-operator-v hud-operator-muted">vault not configured</div>
            ) : context.products.length === 0 ? (
              <div className="hud-operator-v hud-operator-muted">…</div>
            ) : (
              <ul className="hud-operator-list">
                {context.products.map((product) => (
                  <li key={product.name}>
                    <span>{product.name}</span>
                    <span className="hud-operator-kind">{product.kind}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="hud-operator-block">
            <div className="hud-operator-k">ROUTES</div>
            {context.routes.length === 0 ? (
              <div className="hud-operator-v hud-operator-muted">—</div>
            ) : (
              <ul className="hud-operator-list">
                {context.routes.map((route) => (
                  <li key={route.note}>
                    <span>{route.label}</span>
                    <span className="hud-operator-kind">{route.note}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
