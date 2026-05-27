"use client";

import { useState, useEffect } from "react";
import { getRecordedSpans, type OtelSpan } from "@/app/lib/otel/tracer";
import { logService, type LogEntry } from "@/app/services/LogService";

/** Reactive hook for spans and structured logs — used by the dashboard. */
export function useTelemetry() {
  const [spans, setSpans] = useState<OtelSpan[]>(() => getRecordedSpans().slice(0, 10));
  const [logs, setLogs] = useState<LogEntry[]>(() => logService.getEntries());

  useEffect(() => {
    const unsub = logService.subscribe(() => {
      setLogs(logService.getEntries());
      setSpans(getRecordedSpans().slice(0, 10));
    });
    return unsub;
  }, []);

  const clearLogs = () => {
    logService.clear();
    setLogs([]);
  };

  return { spans, logs, clearLogs };
}
