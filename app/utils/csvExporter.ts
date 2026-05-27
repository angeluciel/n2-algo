// ──────────────────────────────────────────────────────────────────────────────
// Browser-safe CSV / JSON download helpers.
// ──────────────────────────────────────────────────────────────────────────────

export function downloadText(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadCSV(csv: string, filename = "executions.csv"): void {
  downloadText(csv, filename, "text/csv;charset=utf-8;");
}

export function downloadJSON(json: string, filename = "executions.json"): void {
  downloadText(json, filename, "application/json");
}

/** Convert an array of objects to CSV, handling nested values as JSON strings. */
export function arrayToCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown): string => {
    const s = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ];
  return lines.join("\n");
}
