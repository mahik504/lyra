"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  appendMessage,
  clearSession,
  createSession,
  type ChatMessage,
  type LyraSession,
  type PendingApproval,
} from "@/lib/lyra/session";
import type { OrbState } from "@/lib/lyra/state";
import {
  createRecognizer,
  probeWebSpeech,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from "@/lib/voice/webSpeech";

interface TurnPayload {
  text: string;
  demo: boolean;
  sources?: ChatMessage["sources"];
  pendingApproval?: PendingApproval | null;
}

interface LyraContextValue {
  session: LyraSession;
  voiceReady: boolean;
  voiceHint: string;
  sendText: (text: string, modality?: "text" | "voice") => Promise<void>;
  clear: () => void;
  cancel: () => void;
  setOrb: (state: OrbState) => void;
  beginTalk: () => void;
  endTalk: () => void;
  toggleVoiceSession: () => void;
  approve: () => Promise<void>;
  reject: () => void;
}

const LyraContext = createContext<LyraContextValue | null>(null);

export function useLyra(): LyraContextValue {
  const value = useContext(LyraContext);
  if (!value) throw new Error("LyraProvider missing");
  return value;
}

export default function LyraProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<LyraSession>(() => createSession());
  const [voiceReady, setVoiceReady] = useState(false);
  const [voiceHint, setVoiceHint] = useState("VOICE · UNAVAILABLE");
  const abortRef = useRef<AbortController | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef("");
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const setOrb = useCallback((orb: OrbState) => {
    setSession((current) => (current.orb === orb ? current : { ...current, orb }));
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    recRef.current?.abort();
    recRef.current = null;
    stopSpeaking();
    setSession((current) => ({
      ...current,
      orb: "CANCELLED",
      voiceCapturing: false,
      task: "CANCELLED",
    }));
    window.setTimeout(() => {
      setSession((current) => ({ ...current, orb: "STANDBY", task: "UNKNOWN" }));
    }, 400);
  }, []);

  const sendText = useCallback(async (text: string, modality: "text" | "voice" = "text") => {
    const trimmed = text.trim();
    if (!trimmed) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const snapshot = sessionRef.current;
    const withUser = appendMessage({ ...snapshot, modality, task: "UNDERSTANDING" }, "user", trimmed, {
      modality,
    });
    setSession({ ...withUser, orb: "THINKING" });

    try {
      const res = await fetch("/api/lyra/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: withUser.id,
          messages: withUser.messages,
          text: trimmed,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("turn-failed");
      const payload = (await res.json()) as TurnPayload;
      setSession((current) => {
        const withLyra = appendMessage(
          { ...current, task: payload.pendingApproval ? "WAITING_FOR_APPROVAL" : "COMPLETED" },
          "lyra",
          payload.text,
          { modality, demo: payload.demo, sources: payload.sources },
        );
        return {
          ...withLyra,
          orb: payload.pendingApproval ? "WAITING_FOR_APPROVAL" : current.voiceSession ? "SPEAKING" : "STANDBY",
          pendingApproval: payload.pendingApproval ?? null,
        };
      });

      if (sessionRef.current.voiceSession && !payload.pendingApproval) {
        try {
          await speakText(payload.text);
        } catch {
          // chat still complete without TTS
        }
        setSession((current) => ({ ...current, orb: "STANDBY" }));
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "turn-failed";
      setSession((current) =>
        appendMessage({ ...current, orb: "ERROR", task: "FAILED" }, "lyra", `Request failed. ${message}`, {
          demo: true,
          modality,
        }),
      );
    }
  }, []);

  const beginTalk = useCallback(() => {
    const rec = createRecognizer();
    if (!rec) {
      setVoiceHint("VOICE · UNAVAILABLE");
      return;
    }
    transcriptRef.current = "";
    recRef.current?.abort();
    recRef.current = rec;
    rec.onresult = (event) => {
      let piece = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        piece += event.results[i]?.[0]?.transcript ?? "";
      }
      transcriptRef.current = piece.trim();
    };
    rec.onerror = () => {
      setSession((current) => ({ ...current, voiceCapturing: false, orb: "ERROR" }));
    };
    rec.onend = () => {
      setSession((current) => ({ ...current, voiceCapturing: false }));
    };
    try {
      rec.start();
      setSession((current) => ({
        ...current,
        voiceSession: true,
        voiceCapturing: true,
        modality: "voice",
        orb: "LISTENING",
        task: "RECEIVED",
      }));
    } catch {
      setVoiceHint("VOICE · UNAVAILABLE");
    }
  }, []);

  const endTalk = useCallback(() => {
    if (!recRef.current && !sessionRef.current.voiceCapturing) return;
    recRef.current?.stop();
    recRef.current = null;
    const spoken = transcriptRef.current.trim();
    transcriptRef.current = "";
    setSession((current) => ({ ...current, voiceCapturing: false, orb: spoken ? "THINKING" : "STANDBY" }));
    if (spoken) void sendText(spoken, "voice");
  }, [sendText]);

  const toggleVoiceSession = useCallback(() => {
    setSession((current) => {
      const next = !current.voiceSession;
      if (!next) stopSpeaking();
      return { ...current, voiceSession: next, orb: next ? current.orb : "STANDBY" };
    });
  }, []);

  const approve = useCallback(async () => {
    const pending = sessionRef.current.pendingApproval;
    if (!pending) return;
    const res = await fetch("/api/lyra/tools/approve", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: pending.id,
        kind: pending.kind,
        sessionId: sessionRef.current.id,
      }),
    });
    const payload = (await res.json()) as { ok?: boolean; error?: string; result?: unknown };
    setSession((current) =>
      appendMessage(
        { ...current, pendingApproval: null, orb: "STANDBY", task: payload.ok === false ? "FAILED" : "COMPLETED" },
        "lyra",
        payload.error ? `Approval failed: ${payload.error}` : JSON.stringify(payload.result ?? payload, null, 2).slice(0, 800),
        { demo: true },
      ),
    );
  }, []);

  const reject = useCallback(() => {
    setSession((current) => ({ ...current, pendingApproval: null, orb: "STANDBY", task: "CANCELLED" }));
  }, []);

  const clear = useCallback(() => {
    cancel();
    setSession((current) => clearSession(current));
  }, [cancel]);

  useEffect(() => {
    const local = probeWebSpeech();
    void fetch("/api/lyra/voice/probe")
      .then((res) => (res.ok ? res.json() : { cloudStt: false, cloudTts: false, flag: false }))
      .then((probe: { cloudStt?: boolean; cloudTts?: boolean; flag?: boolean }) => {
        const stt = local.stt || Boolean(probe.cloudStt);
        const tts = local.tts || Boolean(probe.cloudTts);
        const ready = stt && tts;
        setVoiceReady(ready);
        setVoiceHint(ready ? "VOICE · READY" : "VOICE · UNAVAILABLE");
      })
      .catch(() => {
        const ready = local.stt && local.tts;
        setVoiceReady(ready);
        setVoiceHint(ready ? "VOICE · READY" : "VOICE · UNAVAILABLE");
      });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stopSpeaking();
        if (sessionRef.current.voiceCapturing) endTalk();
        else if (sessionRef.current.orb === "SPEAKING") setOrb("STANDBY");
        return;
      }
      const target = event.target as HTMLElement | null;
      const typing =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (typing) return;
      if (event.repeat) return;
      if (event.code === "Space" || event.key === "Control") {
        event.preventDefault();
        beginTalk();
      }
    };
    const onUp = (event: KeyboardEvent) => {
      if (event.code === "Space" || event.key === "Control") {
        if (sessionRef.current.voiceCapturing) endTalk();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onUp);
    };
  }, [beginTalk, endTalk, setOrb]);

  const value = useMemo<LyraContextValue>(
    () => ({
      session,
      voiceReady,
      voiceHint,
      sendText,
      clear,
      cancel,
      setOrb,
      beginTalk,
      endTalk,
      toggleVoiceSession,
      approve,
      reject,
    }),
    [
      session,
      voiceReady,
      voiceHint,
      sendText,
      clear,
      cancel,
      setOrb,
      beginTalk,
      endTalk,
      toggleVoiceSession,
      approve,
      reject,
    ],
  );

  return <LyraContext.Provider value={value}>{children}</LyraContext.Provider>;
}
