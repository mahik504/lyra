import { clipSpoken } from "@/lib/lyra/spoken";

export interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: { isFinal: boolean; 0: { transcript: string } };
  };
}

type RecognitionCtor = new () => SpeechRecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function probeWebSpeech(): { stt: boolean; tts: boolean } {
  if (typeof window === "undefined") return { stt: false, tts: false };
  return {
    stt: Boolean(recognitionCtor()),
    tts: "speechSynthesis" in window,
  };
}

export function createRecognizer(): SpeechRecognitionLike | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = true;
  return rec;
}

const FEMALE_NAME = /female|zira|samantha|aria|jenny|libby|google us english/i;

let lockedVoiceName: string | null = null;

export function lastVoiceName(): string | null {
  return lockedVoiceName;
}

function waitVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve([]);
  const now = window.speechSynthesis.getVoices();
  if (now.length > 0) return Promise.resolve(now);
  return new Promise((resolve) => {
    const finish = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", finish, { once: true });
    window.setTimeout(finish, 600);
  });
}

export function pickFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const ranked = [
    /zira/i,
    /microsoft aria/i,
    /google us english female/i,
    /samantha/i,
    /jenny/i,
    /libby/i,
    FEMALE_NAME,
  ];
  for (const re of ranked) {
    const hit = voices.find((voice) => re.test(voice.name) || re.test(voice.voiceURI));
    if (hit) return hit;
  }
  return voices.find((voice) => /^en(-|_)/i.test(voice.lang)) ?? voices[0] ?? null;
}

export async function speakText(text: string): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    throw new Error("tts-unavailable");
  }
  const spoken = clipSpoken(text);
  if (!spoken) return;
  const voices = await waitVoices();
  const voice = pickFemaleVoice(voices);
  if (voice) lockedVoiceName = voice.name;

  await new Promise<void>((resolve, reject) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spoken);
    if (voice) utterance.voice = voice;
    utterance.rate = 1.02;
    utterance.pitch = 1.05;
    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error("tts-error"));
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (typeof window === "undefined") return;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
