import { z } from "zod";
import type { ToolRisk } from "@/lib/lyra/session";

export interface ToolDefinition {
  name: string;
  description: string;
  risk: ToolRisk;
  inputSchema: z.ZodTypeAny;
  execute: (input: unknown) => Promise<unknown>;
}

const tools = new Map<string, ToolDefinition>();

export function registerTool(tool: ToolDefinition): void {
  tools.set(tool.name, tool);
}

export function getTool(name: string): ToolDefinition | undefined {
  return tools.get(name);
}

export function listTools(): Omit<ToolDefinition, "execute" | "inputSchema">[] {
  return [...tools.values()].map(({ name, description, risk }) => ({ name, description, risk }));
}

export function listToolDefinitions(): ToolDefinition[] {
  return [...tools.values()];
}

export function requireTool(name: string): ToolDefinition {
  const tool = tools.get(name);
  if (!tool) throw new Error("unknown-tool");
  return tool;
}
