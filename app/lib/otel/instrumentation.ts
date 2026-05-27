"use client";

// ──────────────────────────────────────────────────────────────────────────────
// OTel SDK bootstrap — call initializeTelemetry() once in layout.tsx.
// Returns tracer and meter singletons ready for use.
// ──────────────────────────────────────────────────────────────────────────────

import { getTracer, type Tracer } from "./tracer";
import { getMeter, type Meter } from "./metrics";

export interface TelemetrySDK {
  tracer: Tracer;
  meter: Meter;
  serviceName: string;
  initialized: boolean;
}

let sdk: TelemetrySDK | null = null;

/**
 * Initialises the in-browser telemetry SDK exactly once (idempotent).
 * Safe to call in client components or useEffect hooks.
 */
export function initializeTelemetry(): TelemetrySDK {
  if (sdk) return sdk;

  const tracer = getTracer();
  const meter = getMeter();

  sdk = {
    tracer,
    meter,
    serviceName: "string-search-explorer",
    initialized: true,
  };

  if (process.env.NODE_ENV === "development") {
    console.info("[OTel] Telemetry SDK initialised — service: string-search-explorer");
  }

  return sdk;
}

export function getTelemetrySDK(): TelemetrySDK | null {
  return sdk;
}
