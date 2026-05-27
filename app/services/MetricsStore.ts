"use client";

// ──────────────────────────────────────────────────────────────────────────────
// MetricsStore — accumulates algorithm execution records for the dashboard.
// Persists to localStorage so history survives page reloads.
// ──────────────────────────────────────────────────────────────────────────────

const STORAGE_KEY = "sse:execution-history";
const MAX_RECORDS = 500;

export interface ExecutionRecord {
  id: string;
  timestamp: Date;
  algorithm: string;
  textLength: number;
  patternLength: number;
  executionTimeMs: number;
  comparisons: number;
  matchesCount: number;
  traceId: string;
  spanId: string;
}

type StoreListener = (records: ExecutionRecord[]) => void;

class MetricsStore {
  private records: ExecutionRecord[] = [];
  private listeners: Set<StoreListener> = new Set();
  private idCounter = 0;

  constructor() {
    this.load();
  }

  // ── Persistence ────────────────────────────────────────────────────────────

  private load(): void {
    try {
      if (typeof window === "undefined") return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Array<Omit<ExecutionRecord, "timestamp"> & { timestamp: string }>;
      this.records = parsed.map((r) => ({ ...r, timestamp: new Date(r.timestamp) }));
    } catch {
      // Corrupted storage — start fresh.
      this.records = [];
    }
  }

  private save(): void {
    try {
      if (typeof window === "undefined") return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records.slice(-MAX_RECORDS)));
    } catch {
      // Quota exceeded or unavailable — ignore.
    }
  }

  private notify(): void {
    const snapshot = this.getAll();
    for (const l of this.listeners) l(snapshot);
  }

  // ── Write ──────────────────────────────────────────────────────────────────

  add(record: Omit<ExecutionRecord, "id">): ExecutionRecord {
    const full: ExecutionRecord = { ...record, id: `exec-${++this.idCounter}` };
    if (this.records.length >= MAX_RECORDS) this.records.shift();
    this.records.push(full);
    this.save();
    this.notify();
    return full;
  }

  clear(): void {
    this.records = [];
    this.save();
    this.notify();
  }

  // ── Read ───────────────────────────────────────────────────────────────────

  getAll(): ExecutionRecord[] {
    return [...this.records];
  }

  getByAlgorithm(name: string): ExecutionRecord[] {
    return this.records.filter((r) => r.algorithm === name);
  }

  getAverageTime(algorithm: string): number {
    const recs = this.getByAlgorithm(algorithm);
    if (recs.length === 0) return 0;
    return recs.reduce((s, r) => s + r.executionTimeMs, 0) / recs.length;
  }

  getAverageComparisons(algorithm: string): number {
    const recs = this.getByAlgorithm(algorithm);
    if (recs.length === 0) return 0;
    return recs.reduce((s, r) => s + r.comparisons, 0) / recs.length;
  }

  getTotalExecutions(): number {
    return this.records.length;
  }

  getLastExecution(): ExecutionRecord | null {
    return this.records.at(-1) ?? null;
  }

  getFastestAlgorithm(): string | null {
    const algorithms = [...new Set(this.records.map((r) => r.algorithm))];
    if (algorithms.length === 0) return null;
    return algorithms.reduce((best, alg) =>
      this.getAverageTime(alg) < this.getAverageTime(best) ? alg : best,
    );
  }

  getMostEfficientAlgorithm(): string | null {
    const algorithms = [...new Set(this.records.map((r) => r.algorithm))];
    if (algorithms.length === 0) return null;
    return algorithms.reduce((best, alg) =>
      this.getAverageComparisons(alg) < this.getAverageComparisons(best) ? alg : best,
    );
  }

  // ── Exports ────────────────────────────────────────────────────────────────

  exportAsCSV(): string {
    const headers = ["id", "timestamp", "algorithm", "textLength", "patternLength", "executionTimeMs", "comparisons", "matchesCount", "traceId"];
    const rows = this.records.map((r) =>
      [r.id, r.timestamp.toISOString(), r.algorithm, r.textLength, r.patternLength, r.executionTimeMs.toFixed(4), r.comparisons, r.matchesCount, r.traceId].join(","),
    );
    return [headers.join(","), ...rows].join("\n");
  }

  exportAsJSON(): string {
    return JSON.stringify(this.records, null, 2);
  }

  // ── Subscriptions ──────────────────────────────────────────────────────────

  subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const metricsStore = new MetricsStore();
