// Spreadsheet import: CSV parsed here, .xlsx via read-excel-file (browser, loaded on demand).
export type ImportedCard = {
  front: string;
  back: string;
  topic: string;
  example?: string | undefined;
};

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const sep =
    text.split("\n")[0]?.includes("\t") && !text.split("\n")[0]?.includes(",") ? "\t" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

const FRONT = ["front", "term", "question", "word", "prompt"];
const BACK = ["back", "definition", "answer", "meaning", "explanation"];

/** First row is a header when it names the columns; otherwise columns are front, back, topic, example. */
export function rowsToCards(rows: string[][], fallbackTopic = "Imported"): ImportedCard[] {
  if (rows.length === 0) return [];
  const head = (rows[0] ?? []).map((c) => c.trim().toLowerCase());
  const find = (names: string[]) => head.findIndex((h) => names.includes(h));
  let idx = {
    front: find(FRONT),
    back: find(BACK),
    topic: find(["topic", "section", "category", "theme"]),
    example: find(["example", "examples", "code"]),
  };
  let body = rows.slice(1);
  if (idx.front < 0 || idx.back < 0) {
    idx = { front: 0, back: 1, topic: 2, example: 3 };
    body = rows;
  }
  return body
    .map((r) => ({
      front: (r[idx.front] ?? "").trim(),
      back: (r[idx.back] ?? "").trim(),
      topic: (idx.topic >= 0 ? (r[idx.topic] ?? "") : "").trim() || fallbackTopic,
      example: (idx.example >= 0 ? (r[idx.example] ?? "") : "").trim() || undefined,
    }))
    .filter((c) => c.front && c.back);
}

export async function readSpreadsheet(file: File): Promise<ImportedCard[]> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".xlsx")) {
    const { readSheet } = await import("read-excel-file/browser");
    const data = await readSheet(file);
    return rowsToCards(data.map((r) => r.map((c) => (c == null ? "" : String(c)))));
  }
  return rowsToCards(parseCsv(await file.text()));
}
