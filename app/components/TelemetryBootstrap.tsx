"use client";

import { useEffect } from "react";
import { initializeTelemetry } from "@/app/lib/otel/instrumentation";

/** Mounts once in the layout to initialise the OTel SDK exactly once. */
export function TelemetryBootstrap() {
  useEffect(() => {
    initializeTelemetry();
  }, []);
  return null;
}
