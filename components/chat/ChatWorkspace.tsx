"use client";

import { FormEvent, useEffect, useRef, useState, type RefObject } from "react";
import { useLyra } from "@/components/lyra/LyraProvider";

interface ChatWorkspaceProps {
  inputRef: RefObject<HTMLInputElement | null>;
}

export default function ChatWorkspace({ inputRef }: ChatWorkspaceProps) {
  const { session, sendText, clear, setOrb, beginTalk, endTalk, toggleVoiceSession, cancel, voiceReady } = useLyra();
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
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inputRef]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    void sendText(text, "text");
  };

  const onlineFlag = session.messages.some((message) => message.role === "lyra" && message.demo === false);

  return (
    <section className="desk-demo" aria-label="Conversation">
      <div className="desk-demo-head">
        <span>CONVERSATION</span>
        <span className="desk-demo-flag">{onlineFlag ? "LIVE MODEL" : "DEMO · NOT ONLINE"}</span>
      </div>
      {session.voiceCapturing ? (
        <div className="desk-mic-live" role="status">
          MIC OPEN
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
              {message.sources && message.sources.length > 0 ? (
                <em className="desk-sources">
                  {message.sources.map((source) => source.path ?? source.url ?? source.label).join(" · ")}
                </em>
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
          onChange={(event) => {
            setDraft(event.target.value);
            setOrb(event.target.value.trim() ? "LISTENING" : "STANDBY");
          }}
          placeholder="Type, /search, /fetch URL, /github owner/repo, /capture note"
          autoComplete="off"
        />
        <button type="submit" className="desk-btn">
          SEND
        </button>
        <button
          type="button"
          className={`desk-btn ${session.voiceCapturing ? "is-hot" : ""}`}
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
        <button type="button" className={`desk-btn ${session.voiceSession ? "is-hot" : ""}`} onClick={toggleVoiceSession}>
          {session.voiceSession ? "VOICE ON" : "VOICE SESSION"}
        </button>
        <button type="button" className="desk-btn" onClick={cancel}>
          STOP
        </button>
        <button type="button" className="desk-btn" onClick={clear}>
          CLEAR
        </button>
      </form>
    </section>
  );
}
