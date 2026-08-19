"use client";

import { useCallback, useEffect, useState } from "react";
import { EMPTY_CONTEXT, type OperatorContext } from "@/lib/orchestra/types";

const SIM_TASKS = [
  { name: "SEMANTIC PARSING", pct: 78, note: "Extracting entities…" },
  { name: "VECTOR SEARCH", pct: 42, note: "Querying latent space…" },
  { name: "SYNTHESIS", pct: 0, note: "Awaiting upstream data…" },
] as const;

interface OperatorsRailProps {
  open: boolean;
  onToggle: () => void;
  onInitialize: () => void;
  onBrain: (ready: boolean, online: boolean) => void;
}

export default function OperatorsRail({ open, onToggle, onInitialize, onBrain }: OperatorsRailProps) {
  const [context, setContext] = useState<OperatorContext>(EMPTY_CONTEXT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/operator")
      .then((res) => (res.ok ? res.json() : EMPTY_CONTEXT))
      .then((data: OperatorContext) => {
        if (cancelled) return;
        setContext(data);
        setReady(true);
        onBrain(true, data.status === "online");
      })
      .catch(() => {
        if (cancelled) return;
        setContext(EMPTY_CONTEXT);
        setReady(true);
        onBrain(true, false);
      });
    return () => {
      cancelled = true;
    };
  }, [onBrain]);

  const online = context.status === "online";
  const vaultOffline = ready && !online;

  if (!open) return null;

  return (
    <aside className="desk-operators" aria-label="Operators">
      <div className="desk-operators-head">
        <h2>OPERATORS</h2>
        <div className="desk-operators-live">
          <span className="desk-operators-tick" aria-hidden="true" />
          <span>SIM TASKS · NOT LIVE TOOLS</span>
        </div>
        <button type="button" className="desk-operators-hide" onClick={onToggle}>
          HIDE
        </button>
      </div>

      <div className="desk-task-list">
        {SIM_TASKS.map((task) => (
          <div key={task.name} className={`desk-task ${task.pct === 0 ? "is-pending" : ""}`}>
            {task.pct > 0 && <span className="desk-task-bar" aria-hidden="true" />}
            <div className="desk-task-row">
              <span>{task.name}</span>
              <span className="desk-task-pct">{task.pct}%</span>
            </div>
            <div className="desk-task-track">
              <div className="desk-task-fill" style={{ width: `${task.pct}%` }} />
              {task.pct > 0 && <div className="desk-task-shimmer" />}
            </div>
            <div className="desk-task-note">
              <span>{task.note}</span>
              <span className="desk-sim">SIM</span>
            </div>
          </div>
        ))}
      </div>

      <div className="desk-brain-block">
        <div className="desk-operator-k">BRAIN</div>
        <div className="desk-operator-v">{ready ? (context.focus ?? "—") : "…"}</div>
        <div className="desk-operator-k">PROJECTS</div>
        {vaultOffline ? (
          <div className="desk-operator-muted">vault not configured</div>
        ) : context.products.length === 0 ? (
          <div className="desk-operator-muted">—</div>
        ) : (
          <ul className="desk-operator-list">
            {context.products.map((product) => (
              <li key={product.name}>
                <span>{product.name}</span>
                <span className="desk-operator-kind">{product.kind}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="button" className="desk-init" onClick={onInitialize}>
        INITIALIZE
      </button>
    </aside>
  );
}

export function useOperatorsToggle(initial = true) {
  const [open, setOpen] = useState(initial);
  const toggle = useCallback(() => setOpen((value) => !value), []);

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

  return { open, toggle };
}
