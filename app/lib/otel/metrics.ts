"use client";

// ──────────────────────────────────────────────────────────────────────────────
// In-memory OTel-compatible metrics layer for the browser.
// Counters, histograms and gauges — values accumulate and are exposed via
// getMeterSnapshot() for dashboard consumption.
// ──────────────────────────────────────────────────────────────────────────────

export interface MetricPoint {
  labels: Record<string, string>;
  value: number;
  timestamp: number;
}

interface CounterState {
  type: "counter";
  name: string;
  points: MetricPoint[];
}

interface HistogramState {
  type: "histogram";
  name: string;
  points: MetricPoint[];
}

type MetricState = CounterState | HistogramState;

const registry = new Map<string, MetricState>();

export class Counter {
  constructor(private readonly name: string) {}

  add(value: number, labels: Record<string, string> = {}): void {
    let state = registry.get(this.name) as CounterState | undefined;
    if (!state) {
      state = { type: "counter", name: this.name, points: [] };
      registry.set(this.name, state);
    }
    state.points.push({ labels, value, timestamp: Date.now() });
  }
}

export class Histogram {
  constructor(private readonly name: string) {}

  record(value: number, labels: Record<string, string> = {}): void {
    let state = registry.get(this.name) as HistogramState | undefined;
    if (!state) {
      state = { type: "histogram", name: this.name, points: [] };
      registry.set(this.name, state);
    }
    state.points.push({ labels, value, timestamp: Date.now() });
  }
}

export class Meter {
  createCounter(name: string): Counter {
    return new Counter(name);
  }

  createHistogram(name: string): Histogram {
    return new Histogram(name);
  }
}

export interface MeterSnapshot {
  name: string;
  type: "counter" | "histogram";
  total: number;
  count: number;
  byLabel: Record<string, number>;
}

export function getMeterSnapshot(): MeterSnapshot[] {
  const result: MeterSnapshot[] = [];
  for (const [, state] of registry) {
    const byLabel: Record<string, number> = {};
    let total = 0;
    for (const pt of state.points) {
      total += pt.value;
      const key = JSON.stringify(pt.labels);
      byLabel[key] = (byLabel[key] ?? 0) + pt.value;
    }
    result.push({ name: state.name, type: state.type, total, count: state.points.length, byLabel });
  }
  return result;
}

export function clearMetrics(): void {
  registry.clear();
}

// ── Singleton ──────────────────────────────────────────────────────────────────
let _meter: Meter | null = null;

export function getMeter(): Meter {
  if (!_meter) _meter = new Meter();
  return _meter;
}
