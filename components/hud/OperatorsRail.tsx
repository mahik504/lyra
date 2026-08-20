"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import ReadinessStrip from "@/components/hud/ReadinessStrip";
import { useLyra } from "@/components/lyra/LyraProvider";
import { youtubeEmbedUrl, extractYoutubeId } from "@/lib/media/youtube";
import { EMPTY_CONTEXT, type OperatorContext } from "@/lib/orchestra/types";

interface OperatorsRailProps {
  open: boolean;
  onToggle: () => void;
  onInitialize: () => void;
  onBrain: (ready: boolean, online: boolean) => void;
}

type DockTab = "task" | "sources" | "watch";

function clip(text: string, max = 72) {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

export default function OperatorsRail({ open, onToggle, onInitialize, onBrain }: OperatorsRailProps) {
  const { session, sendText } = useLyra();
  const [online, setOnline] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);
  const [tab, setTab] = useState<DockTab>("task");
  const [workDraft, setWorkDraft] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/operator")
      .then((res) => (res.ok ? res.json() : EMPTY_CONTEXT))
      .then((data: OperatorContext) => {
        if (cancelled) return;
        setOnline(data.status === "online");
        setFocus(data.focus);
        onBrain(true, data.status === "online");
      })
      .catch(() => {
        if (cancelled) return;
        setOnline(false);
        setFocus(null);
        onBrain(true, false);
      });
    return () => {
      cancelled = true;
    };
  }, [onBrain]);

  const lastLyra = [...session.messages].reverse().find((message) => message.role === "lyra");
  const sources = lastLyra?.sources ?? [];
  const live = session.orb !== "STANDBY" && session.orb !== "CANCELLED";
  const watchId = session.watchUrl ? extractYoutubeId(session.watchUrl) : null;

  useEffect(() => {
    if (watchId) setTab("watch");
    else if (sources.length > 0) setTab("sources");
  }, [watchId, sources.length]);

  const onWork = (event: FormEvent) => {
    event.preventDefault();
    const path = workDraft.trim();
    if (!path) return;
    setWorkDraft("");
    void sendText(`/work ${path}`, "text");
  };

  if (!open) return null;

  return (
    <aside className="desk-operators" aria-label="Work dock">
      <div className="desk-operators-head">
        <h2>WORK</h2>
        <div className="desk-operators-live">
          <span className="desk-operators-tick" aria-hidden="true" />
          <span>{live ? `LIVE · ${session.activity}` : "STANDBY · SESSION"}</span>
        </div>
        <button type="button" className="desk-operators-hide" onClick={onToggle}>
          HIDE
        </button>
      </div>

      <div className="desk-dock-tabs" role="tablist">
        {(["task", "sources", "watch"] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "is-on" : ""}
            onClick={() => setTab(id)}
          >
            {id.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === "task" ? (
        <div className="desk-task-list">
          <div className={`desk-task ${live ? "" : "is-pending"}`}>
            {live && <span className="desk-task-bar" aria-hidden="true" />}
            <div className="desk-task-row">
              <span>ACTIVITY</span>
              <span className="desk-task-pct">{session.activity}</span>
            </div>
            <div className="desk-task-note">
              <span>TASK {session.task}</span>
            </div>
          </div>
          <div className="desk-task">
            <div className="desk-task-row">
              <span>WORKSPACE</span>
            </div>
            <div className="desk-task-note">
              <span>{session.workspace ?? "NO WORKSPACE · ask LYRA or load a folder"}</span>
            </div>
          </div>
          <form className="desk-work-form" onSubmit={onWork}>
            <label className="visually-hidden" htmlFor="lyra-work-path">
              Folder path
            </label>
            <input
              id="lyra-work-path"
              value={workDraft}
              onChange={(event) => setWorkDraft(event.target.value)}
              placeholder="C:\projects\LYRA"
              className="desk-work-input"
              autoComplete="off"
            />
            <button type="submit" className="desk-quiet">
              LOAD
            </button>
          </form>
          <div className="desk-task">
            <div className="desk-task-row">
              <span>MODEL</span>
            </div>
            <div className="desk-task-note">
              <span>{session.modelId ?? (lastLyra?.demo ? "DEMO" : "—")}</span>
            </div>
          </div>
        </div>
      ) : null}

      {tab === "sources" ? (
        <div className="desk-task-list">
          {sources.length === 0 ? (
            <div className="desk-operator-muted">No sources this turn. Search or open a folder first.</div>
          ) : (
            <ul className="desk-source-list">
              {sources.map((source) => {
                const href = source.url;
                const label = source.path ?? source.url ?? source.label;
                return (
                  <li key={label}>
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer">
                        {clip(source.label || href, 48)}
                      </a>
                    ) : (
                      <span>{clip(label, 48)}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {session.toolsUsed.length > 0 ? (
            <div className="desk-operator-muted">TOOLS · {session.toolsUsed.join(" · ")}</div>
          ) : null}
        </div>
      ) : null}

      {tab === "watch" ? (
        <div className="desk-task-list">
          {watchId ? (
            <div className="desk-watch">
              <iframe
                title="YouTube watch"
                src={youtubeEmbedUrl(watchId)}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="desk-operator-muted">No video URL this turn. Ask LYRA to play a YouTube link.</div>
          )}
          <div className="desk-operator-muted">SPOTIFY · UNAVAILABLE</div>
        </div>
      ) : null}

      <div className="desk-brain-block">
        <div className="desk-operator-k">READY</div>
        <ReadinessStrip />
        {focus ? (
          <>
            <div className="desk-operator-k">VAULT FOCUS</div>
            <div className="desk-operator-v">{focus}</div>
          </>
        ) : null}
        <div className="desk-operator-k">DEVICE LINK</div>
        <div className="desk-operator-muted">PHONE ↔ LAPTOP · UNAVAILABLE</div>
        <div className="desk-operator-muted">{online ? "VAULT · ONLINE" : "VAULT · STANDBY"}</div>
      </div>

      <button type="button" className="desk-init" onClick={onInitialize}>
        FOCUS INPUT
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
