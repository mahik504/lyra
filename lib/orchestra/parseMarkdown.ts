export function sectionAfter(markdown: string, heading: string): string {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`^${escaped}\\s*$`, "m");
  const match = re.exec(markdown);
  if (!match) return "";
  const rest = markdown.slice(match.index + match[0].length);
  const next = rest.search(/^##\s+/m);
  return next === -1 ? rest : rest.slice(0, next);
}

export function parseFirstTable(block: string): string[][] {
  const lines = block.split(/\r?\n/);
  const tableLines: string[] = [];
  let inTable = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("|")) {
      inTable = true;
      tableLines.push(trimmed);
    } else if (inTable) {
      break;
    }
  }
  if (tableLines.length < 3) return [];

  const splitRow = (line: string) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const header = splitRow(tableLines[0]);
  const rows: string[][] = [];
  for (const line of tableLines.slice(1)) {
    const cells = splitRow(line);
    if (cells.every((cell) => /^[-:\s]+$/.test(cell))) continue;
    while (cells.length < header.length) cells.push("");
    rows.push(cells.slice(0, header.length));
  }
  return rows;
}

export function stripMachinePaths(text: string): string {
  const without = text
    .replace(/`[^`]+`/g, "")
    .replace(/[A-Za-z]:\\[^\s|]+/g, "")
    .replace(/https?:\/\/[^\s|]+/g, "");
  return without
    .split("·")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !/^(repo|GitHub)$/i.test(part))
    .join(" · ")
    .replace(/\s{2,}/g, " ");
}

export function firstBacktick(text: string): string | null {
  const match = text.match(/`([^`]+)`/);
  return match ? match[1] : null;
}
