export type WebReady = "search" | "brave";
export type GithubReady = "public" | "token";
export type ModelProbeState = "live" | "offline" | "unconfigured";

export interface ReadyPayload {
  brain: boolean;
  model: boolean;
  modelId: string | null;
  modelProbe: ModelProbeState;
  voice: {
    flag: boolean;
    cloudStt: boolean;
    cloudTts: boolean;
  };
  web: WebReady;
  github: GithubReady;
  mcp: boolean;
  device: boolean;
  ledger: "sqlite" | "json";
}
