import type { OrbState, TaskState } from "./state";

export type ChatRole = "user" | "lyra";
export type Modality = "text" | "voice";
export type ToolRisk = "low" | "medium" | "high";

export interface ChatSource {
  label: string;
  path?: string;
  url?: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  at: number;
  modality: Modality;
  demo?: boolean;
  sources?: ChatSource[];
}

export interface PendingApproval {
  id: string;
  kind: "tool" | "write";
  title: string;
  preview: string;
  risk: ToolRisk;
  tool?: string;
  input?: unknown;
}

export interface LyraSession {
  id: string;
  messages: ChatMessage[];
  orb: OrbState;
  task: TaskState;
  modality: Modality;
  voiceSession: boolean;
  voiceCapturing: boolean;
  pendingApproval: PendingApproval | null;
}

export function createSession(): LyraSession {
  return {
    id: `local-${Date.now().toString(36)}`,
    messages: [],
    orb: "STANDBY",
    task: "UNKNOWN",
    modality: "text",
    voiceSession: false,
    voiceCapturing: false,
    pendingApproval: null,
  };
}

export function newMessageId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function appendMessage(
  session: LyraSession,
  role: ChatRole,
  text: string,
  extra?: Partial<Pick<ChatMessage, "modality" | "demo" | "sources">>,
): LyraSession {
  return {
    ...session,
    messages: [
      ...session.messages,
      {
        id: newMessageId(role),
        role,
        text,
        at: Date.now(),
        modality: extra?.modality ?? session.modality,
        demo: extra?.demo,
        sources: extra?.sources,
      },
    ],
  };
}

export function clearSession(session: LyraSession): LyraSession {
  return {
    ...session,
    messages: [],
    orb: "STANDBY",
    task: "UNKNOWN",
    pendingApproval: null,
    voiceCapturing: false,
  };
}
