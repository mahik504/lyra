import type { OrbState, TaskState } from "./state";

export type ChatRole = "user" | "lyra";
export type Modality = "text" | "voice";
export type ToolRisk = "low" | "medium" | "high";
export type OperatorMode = "daily" | "complex";
export type ActivityState = "STANDBY" | "WORKING" | "SEARCHING" | "READING" | "SPEAKING" | "WATCHING";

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
  spoken?: string;
  toolsUsed?: string[];
  modelId?: string | null;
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
  mode: OperatorMode;
  workspace: string | null;
  activity: ActivityState;
  toolsUsed: string[];
  modelId: string | null;
  watchUrl: string | null;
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
    mode: "daily",
    workspace: null,
    activity: "STANDBY",
    toolsUsed: [],
    modelId: null,
    watchUrl: null,
  };
}

export function newMessageId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function appendMessage(
  session: LyraSession,
  role: ChatRole,
  text: string,
  extra?: Partial<Pick<ChatMessage, "modality" | "demo" | "sources" | "spoken" | "toolsUsed" | "modelId">>,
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
        spoken: extra?.spoken,
        toolsUsed: extra?.toolsUsed,
        modelId: extra?.modelId,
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
    workspace: null,
    activity: "STANDBY",
    toolsUsed: [],
    modelId: null,
    watchUrl: null,
  };
}
