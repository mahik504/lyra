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
  type ActivityState,
  type ChatMessage,
  type LyraSession,
  type OperatorMode,
  type PendingApproval,
} from "@/lib/lyra/session";
import type { OrbState } from "@/lib/lyra/state";
import {
  createRecognizer,
  lastVoiceName,
  probeWebSpeech,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from "@/lib/voice/webSpeech";

interface TurnPayload {
  text: string;
  spoken?: string;
  demo: boolean;
  sources?: ChatMessage["sources"];
  pendingApproval?: PendingApproval | null;
  toolsUsed?: string[];
  model?: string | null;
  workspace?: string | null;
  watchUrl?: string | null;
  activity?: ActivityState;
}

interface LyraContextValue {
  session: LyraSession;
  voiceReady: boolean;
  voiceHint: string;
  interimTranscript: string;
  sendText: (text: string, modality?: "text" | "voice") => Promise<void>;
  clear: () => void;
  cancel: () => void;
  setOrb: (state: OrbState) => void;
  setMode: (mode: OperatorMode) => void;
  beginTalk: () => void;
  endTalk: () => void;
  toggleVoiceSession: () => void;
  approve: () => Promise<void>;
  reject: () => void;
}

function sleepAbort(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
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
  const [interimTranscript, setInterimTranscript] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef("");
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const setOrb = useCallback((orb: OrbState) => {
    setSession((current) => (current.orb === orb ? current : { ...current, orb }));
  }, []);

  const setMode = useCallback((mode: OperatorMode) => {
    setSession((current) => (current.mode === mode ? current : { ...current, mode }));
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    recRef.current?.abort();
    recRef.current = null;
    transcriptRef.current = "";
    setInterimTranscript("");
    stopSpeaking();
    setSession((current) => ({
      ...current,
      orb: "CANCELLED",
      voiceCapturing: false,
      task: "CANCELLED",
      activity: "STANDBY",
    }));
    window.setTimeout(() => {
      setSession((current) => ({ ...current, orb: "STANDBY", task: "UNKNOWN", activity: "STANDBY" }));
    }, 400);
  }, []);

  const sendText = useCallback(async (text: string, modality: "text" | "voice" = "text") => {
    const trimmed = text.trim();
    if (!trimmed) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const snapshot = sessionRef.current;
    const withUser = appendMessage(
      { ...snapshot, modality, task: "UNDERSTANDING", activity: "WORKING" },
      "user",
      trimmed,
      { modality },
    );
    setSession({ ...withUser, orb: "THINKING", activity: "WORKING" });

    try {
      const res = await fetch("/api/lyra/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: withUser.id,
          messages: withUser.messages,
          text: trimmed,
          mode: withUser.mode,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("turn-failed");
      const payload = (await res.json()) as TurnPayload;
      const toolsUsed = payload.toolsUsed ?? [];
      const pulseVerify = toolsUsed.length > 0 && !payload.pendingApproval;
      setSession((current) => {
        const withLyra = appendMessage(
          {
            ...current,
            task: payload.pendingApproval ? "WAITING_FOR_APPROVAL" : pulseVerify ? "VERIFYING" : "COMPLETED",
            activity: payload.activity ?? "STANDBY",
            toolsUsed,
            modelId: payload.model ?? null,
            workspace: payload.workspace ?? current.workspace,
            watchUrl: payload.watchUrl ?? null,
          },
          "lyra",
          payload.text,
          {
            modality,
            demo: payload.demo,
            sources: payload.sources,
            spoken: payload.spoken,
            toolsUsed,
            modelId: payload.model,
          },
        );
        return {
          ...withLyra,
          orb: payload.pendingApproval ? "WAITING_FOR_APPROVAL" : pulseVerify ? "VERIFYING" : current.voiceSession ? "SPEAKING" : "STANDBY",
          pendingApproval: payload.pendingApproval ?? null,
          activity: current.voiceSession && !payload.pendingApproval && !pulseVerify ? "SPEAKING" : (payload.activity ?? "STANDBY"),
        };
      });

      if (pulseVerify) {
        try {
          await sleepAbort(280, controller.signal);
          setSession((current) => ({ ...current, orb: "SUCCESS", task: "COMPLETED" }));
          await sleepAbort(400, controller.signal);
        } catch {
          return;
        }
        if (controller.signal.aborted) return;
        setSession((current) => ({
          ...current,
          orb: current.voiceSession ? "SPEAKING" : "STANDBY",
          activity: current.voiceSession ? "SPEAKING" : (payload.activity ?? "STANDBY"),
        }));
      }

      if (sessionRef.current.voiceSession && !payload.pendingApproval) {
        try {
          await speakText(payload.spoken || payload.text);
        } catch {
          // chat still complete without TTS
        }
        if (controller.signal.aborted) return;
        setSession((current) => ({ ...current, orb: "STANDBY", activity: payload.activity ?? "STANDBY" }));
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "turn-failed";
      setSession((current) =>
        appendMessage({ ...current, orb: "ERROR", task: "FAILED", activity: "STANDBY" }, "lyra", `Request failed. ${message}`, {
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
    setInterimTranscript("");
    recRef.current?.abort();
    recRef.current = rec;
    rec.onresult = (event) => {
      let piece = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        piece += event.results[i]?.[0]?.transcript ?? "";
      }
      const next = piece.trim();
      transcriptRef.current = next;
      setInterimTranscript(next);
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
        activity: "WORKING",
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
    setInterimTranscript("");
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
        const named = lastVoiceName();
        setVoiceHint(ready ? (named ? `VOICE · BROWSER · ${named}` : "VOICE · BROWSER · FEMALE") : "VOICE · UNAVAILABLE");
      })
      .catch(() => {
        const ready = local.stt && local.tts;
        setVoiceReady(ready);
        setVoiceHint(ready ? "VOICE · BROWSER · FEMALE" : "VOICE · UNAVAILABLE");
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
      interimTranscript,
      sendText,
      clear,
      cancel,
      setOrb,
      setMode,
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
      interimTranscript,
      sendText,
      clear,
      cancel,
      setOrb,
      setMode,
      beginTalk,
      endTalk,
      toggleVoiceSession,
      approve,
      reject,
    ],
  );

  return <LyraContext.Provider value={value}>{children}</LyraContext.Provider>;
}
