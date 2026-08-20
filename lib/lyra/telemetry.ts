import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { isModelConfigured, modelRouteId } from "@/lib/models/gateway";
import { probeModel } from "@/lib/models/probe";

const execFileAsync = promisify(execFile);

export interface TelemetryGpu {
  name: string;
  utilPct?: number;
}

export interface TelemetryPayload {
  hostname: string;
  platform: string;
  arch: string;
  cpuCount: number;
  cpuUsedPct: number | null;
  memUsedPct: number | null;
  llmPingMs: number | null;
  modelId: string | null;
  modelLive: boolean;
  gpu: TelemetryGpu | null;
}

function cpuTimes() {
  return os.cpus().map((cpu) => cpu.times);
}

function cpuUsedPct(
  before: ReturnType<typeof cpuTimes>,
  after: ReturnType<typeof cpuTimes>,
): number | null {
  let idle = 0;
  let total = 0;
  for (let i = 0; i < before.length; i += 1) {
    const a = before[i];
    const b = after[i];
    if (!a || !b) continue;
    const idleDelta = b.idle - a.idle;
    const totalDelta =
      b.user - a.user + (b.nice - a.nice) + (b.sys - a.sys) + (b.irq - a.irq) + idleDelta;
    idle += idleDelta;
    total += totalDelta;
  }
  if (total <= 0) return null;
  return Math.round((1 - idle / total) * 100);
}

async function readGpu(): Promise<TelemetryGpu | null> {
  try {
    const { stdout } = await execFileAsync(
      "nvidia-smi",
      ["--query-gpu=name,utilization.gpu", "--format=csv,noheader,nounits"],
      { timeout: 1500, windowsHide: true },
    );
    const line = stdout.trim().split(/\r?\n/)[0];
    if (!line) return null;
    const [name, util] = line.split(",").map((part) => part.trim());
    if (!name) return null;
    const utilPct = Number(util);
    return { name, utilPct: Number.isFinite(utilPct) ? utilPct : undefined };
  } catch {
    return null;
  }
}

export async function readTelemetry(): Promise<TelemetryPayload> {
  const before = cpuTimes();
  await new Promise((resolve) => setTimeout(resolve, 80));
  const cpuUsed = cpuUsedPct(before, cpuTimes());
  const total = os.totalmem();
  const free = os.freemem();
  const memUsedPct = total > 0 ? Math.round(((total - free) / total) * 100) : null;
  const probe = isModelConfigured() ? await probeModel(8000) : { ok: false, ms: null, modelId: null };
  const gpu = await readGpu();

  return {
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    cpuCount: os.cpus().length,
    cpuUsedPct: cpuUsed,
    memUsedPct,
    llmPingMs: probe.ms,
    modelId: probe.modelId ?? (isModelConfigured() ? modelRouteId() : null),
    modelLive: probe.ok,
    gpu,
  };
}
