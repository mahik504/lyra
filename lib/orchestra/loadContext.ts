import fs from "node:fs";
import {
  EMPTY_CONTEXT,
  type OperatorContext,
  type OperatorProduct,
  type OperatorRoute,
} from "./types";
import { firstBacktick, parseFirstTable, sectionAfter, stripMachinePaths } from "./parseMarkdown";
import { getVaultRoot, resolveAllowedVaultFile } from "./vaultPath";

const PRODUCT_KINDS = new Set(["college", "personal", "hiring-cv"]);

export function loadOperatorContext(): OperatorContext {
  const root = getVaultRoot();
  if (!root || !fs.existsSync(root)) return EMPTY_CONTEXT;

  try {
    const startHere = fs.readFileSync(resolveAllowedVaultFile(root, "START HERE.md"), "utf8");
    const routesMd = fs.readFileSync(resolveAllowedVaultFile(root, "routes.md"), "utf8");
    const products = parseProducts(startHere);
    return {
      status: "online",
      focus: pickFocus(products),
      products,
      routes: parseRoutes(routesMd),
    };
  } catch {
    return EMPTY_CONTEXT;
  }
}

function parseProducts(startHere: string): OperatorProduct[] {
  const block = sectionAfter(startHere, "## State of the brain");
  const rows = parseFirstTable(block);
  const products: OperatorProduct[] = [];
  for (const row of rows) {
    const [name, kind, status] = row;
    if (!name || !PRODUCT_KINDS.has(kind)) continue;
    products.push({
      name,
      kind,
      status: stripMachinePaths(status ?? ""),
    });
  }
  return products;
}

function pickFocus(products: OperatorProduct[]): string | null {
  const hit = products.find(
    (product) => product.kind === "hiring-cv" && !/shipped/i.test(product.status),
  );
  return hit?.name ?? products[0]?.name ?? null;
}

function parseRoutes(routesMd: string): OperatorRoute[] {
  const rows = parseFirstTable(routesMd);
  const routes: OperatorRoute[] = [];
  for (const row of rows) {
    const [talkingAbout, open] = row;
    if (!talkingAbout || !open) continue;
    if (/career\.md/i.test(open)) continue;
    const note = firstBacktick(open);
    if (!note || !note.replace(/\\/g, "/").includes("projects/")) continue;
    const label = talkingAbout.split(",")[0]?.trim();
    if (!label) continue;
    routes.push({ label, note });
  }
  return routes;
}
