/** Numbers and + - * / ( ) only. No eval. */

const TOKEN = /\d+(?:\.\d+)?|[+\-*/()]/g;

function tokenize(expr: string): string[] {
  const cleaned = expr.replace(/\s+/g, "");
  if (!cleaned || cleaned.length > 80) throw new Error("calc-invalid");
  if (!/^[\d+\-*/().]+$/.test(cleaned)) throw new Error("calc-invalid");
  const tokens = cleaned.match(TOKEN);
  if (!tokens || tokens.join("") !== cleaned) throw new Error("calc-invalid");
  return tokens;
}

function parse(tokens: string[]): number {
  let i = 0;

  function peek(): string | undefined {
    return tokens[i];
  }
  function eat(expected?: string): string {
    const tok = tokens[i];
    if (!tok || (expected && tok !== expected)) throw new Error("calc-invalid");
    i += 1;
    return tok;
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = eat();
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (peek() === "*" || peek() === "/") {
      const op = eat();
      const right = parseFactor();
      if (op === "/") {
        if (right === 0) throw new Error("calc-div-zero");
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseFactor(): number {
    if (peek() === "+") {
      eat("+");
      return parseFactor();
    }
    if (peek() === "-") {
      eat("-");
      return -parseFactor();
    }
    if (peek() === "(") {
      eat("(");
      const value = parseExpr();
      eat(")");
      return value;
    }
    const tok = eat();
    if (!/^\d/.test(tok)) throw new Error("calc-invalid");
    return Number(tok);
  }

  const value = parseExpr();
  if (i !== tokens.length) throw new Error("calc-invalid");
  if (!Number.isFinite(value)) throw new Error("calc-invalid");
  return value;
}

export function evaluateCalc(expression: string): { expression: string; value: number } {
  const value = parse(tokenize(expression));
  return { expression: expression.trim(), value };
}
