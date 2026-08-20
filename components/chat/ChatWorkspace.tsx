"use client";

import { FormEvent, useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useLyra } from "@/components/lyra/LyraProvider";

interface ChatWorkspaceProps {
  open: boolean;
  onToggle: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

export default function ChatWorkspace({ open, onToggle, inputRef }: ChatWorkspaceProps) {
  const { session, sendText, clear, beginTalk, endTalk, toggleVoiceSession, cancel, voiceReady, interimTranscript } =
    useLyra();
  const [draft, setDraft] = useState("");
  const logRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [session.messages.length]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/") return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      event.preventDefault();
      if (!open) onToggle();
      window.setTimeout(() => inputRef.current?.focus(), 0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inputRef, onToggle, open]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    void sendText(text, "text");
  };

  const onlineFlag = session.messages.some((message) => message.role === "lyra" && message.demo === false);
  const activity =
    session.orb === "VERIFYING"
      ? "VERIFYING"
      : session.orb === "SUCCESS"
        ? "SUCCESS"
        : session.orb === "THINKING" || session.orb === "PLANNING" || session.orb === "ACTING"
          ? session.activity === "STANDBY"
            ? "WORKING"
            : session.activity
          : session.activity;

  if (!open) {
    return (
      <button type="button" className="desk-chat-tab" onClick={onToggle}>
        H · CHAT
      </button>
    );
  }

  return (
    <section className="desk-demo" aria-label="Conversation">
      <div className="desk-demo-head">
        <span>CONVERSATION · {activity}</span>
        <span className="desk-demo-flag">{onlineFlag ? `LIVE · ${session.modelId ?? "MODEL"}` : "DEMO · NOT ONLINE"}</span>
        <button type="button" className="desk-quiet" onClick={onToggle}>
          HIDE
        </button>
      </div>
      {session.voiceCapturing ? (
        <div className="desk-mic-live" role="status">
          MIC OPEN
          {interimTranscript ? <p className="desk-mic-interim">{interimTranscript}</p> : null}
        </div>
      ) : null}
      <ul className="desk-demo-log" ref={logRef}>
        {session.messages.length === 0 ? (
          <li className="desk-demo-empty">Type, or hold Space / HOLD TO TALK. Esc stops speech.</li>
        ) : (
          session.messages.map((message) => (
            <li key={message.id} className={`desk-demo-line is-${message.role}`}>
              <span>
                {message.role === "user" ? "YOU" : "LYRA"}
                {message.modality === "voice" ? " · VOICE" : ""}
                {message.demo ? " · DEMO" : ""}
              </span>
              {message.text}
              {message.role === "lyra" && message.modelId ? (
                <em className="desk-sources">MODEL · {message.modelId}</em>
              ) : null}
              {message.sources && message.sources.length > 0 ? (
                <em className="desk-sources">
                  SOURCES · {message.sources.map((source) => source.path ?? source.url ?? source.label).join(" · ")}
                </em>
              ) : null}
              {message.toolsUsed && message.toolsUsed.length > 0 ? (
                <em className="desk-sources">TOOLS · {message.toolsUsed.join(" · ")}</em>
              ) : null}
            </li>
          ))
        )}
      </ul>
      <form className="desk-demo-form" onSubmit={onSubmit}>
        <label className="visually-hidden" htmlFor="lyra-demo-input">
          Message
        </label>
        <input
          ref={inputRef}
          id="lyra-demo-input"
          className="desk-demo-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Type, /work path, /play URL, /search, /remember"
          autoComplete="off"
        />
        <button
          type="button"
          className={`desk-btn desk-btn-talk ${session.voiceCapturing ? "is-hot" : ""}`}
          disabled={!voiceReady}
          onPointerDown={(event) => {
            event.preventDefault();
            beginTalk();
          }}
          onPointerUp={() => endTalk()}
          onPointerLeave={() => {
            if (session.voiceCapturing) endTalk();
          }}
        >
          HOLD TO TALK
        </button>
        <div className="desk-quiet-row">
          <button type="submit" className="desk-quiet">
            SEND
          </button>
          <button
            type="button"
            className={`desk-quiet ${session.voiceSession ? "is-on" : ""}`}
            onClick={toggleVoiceSession}
          >
            {session.voiceSession ? "VOICE · ON" : "VOICE"}
          </button>
          <button type="button" className="desk-quiet" onClick={cancel}>
            STOP
          </button>
          <button type="button" className="desk-quiet" onClick={clear}>
            CLEAR
          </button>
        </div>
      </form>
    </section>
  );
}

export function useChatToggle(initial = true) {
  const [open, setOpen] = useState(initial);
  const toggle = useCallback(() => setOpen((value) => !value), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "h" && event.key !== "H") return;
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
