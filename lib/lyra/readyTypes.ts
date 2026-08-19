export interface ReadyPayload {
  brain: boolean;
  model: boolean;
  voice: {
    flag: boolean;
    cloudStt: boolean;
    cloudTts: boolean;
  };
  web: boolean;
  github: boolean;
  mcp: boolean;
  device: boolean;
  ledger: "sqlite" | "json";
}
