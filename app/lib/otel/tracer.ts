"use client";

// ──────────────────────────────────────────────────────────────────────────────
// Lightweight OTel-compatible tracer for the browser.
// Follows the OpenTelemetry Trace API conventions without requiring sdk-node.
// ──────────────────────────────────────────────────────────────────────────────

export interface SpanAttributes {
  [key: string]: string | number | boolean;
}

export interface OtelSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  startTimeMs: number;
  endTimeMs?: number;
  durationMs?: number;
  attributes: SpanAttributes;
  status: "unset" | "ok" | "error";
  events: Array<{ name: string; timeMs: number; attributes?: SpanAttributes }>;
}

/** Global store of all recorded spans (kept in memory, capped at 200). */
const spanStore: OtelSpan[] = [];
const MAX_SPANS = 200;

function generateId(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

export class Tracer {
  private readonly serviceName: string;

  constructor(serviceName: string) {
    this.serviceName = serviceName;
  }

  startSpan(name: string, parentSpan?: OtelSpan): OtelSpan {
    const span: OtelSpan = {
      traceId: parentSpan ? parentSpan.traceId : generateId(16),
      spanId: generateId(8),
      parentSpanId: parentSpan?.spanId,
      name,
      startTimeMs: performance.now(),
      attributes: { "service.name": this.serviceName },
      status: "unset",
      events: [],
    };
    return span;
  }

  endSpan(span: OtelSpan, attributes?: SpanAttributes): OtelSpan {
    span.endTimeMs = performance.now();
    span.durationMs = span.endTimeMs - span.startTimeMs;
    span.status = "ok";
    if (attributes) Object.assign(span.attributes, attributes);

    if (spanStore.length >= MAX_SPANS) spanStore.shift();
    spanStore.push({ ...span });

    if (process.env.NODE_ENV === "development") {
      console.debug(
        `[OTel] ${span.name} | trace=${span.traceId.slice(0, 8)} span=${span.spanId} dur=${span.durationMs?.toFixed(2)}ms`,
        span.attributes,
      );
    }

    return span;
  }

  addEvent(span: OtelSpan, name: string, attributes?: SpanAttributes): void {
    span.events.push({ name, timeMs: performance.now(), attributes });
  }

  setError(span: OtelSpan, error: Error): void {
    span.status = "error";
    span.attributes["error.message"] = error.message;
    span.attributes["error.type"] = error.name;
  }
}

/** Returns a defensive copy of all recorded spans (most recent first). */
export function getRecordedSpans(): OtelSpan[] {
  return [...spanStore].reverse();
}

export function clearSpans(): void {
  spanStore.length = 0;
}

// ── Singleton ──────────────────────────────────────────────────────────────────
let _tracer: Tracer | null = null;

export function getTracer(): Tracer {
  if (!_tracer) _tracer = new Tracer("string-search-explorer");
  return _tracer;
}
