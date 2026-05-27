"use client";

// Re-export from the new useSearchRunner so existing page.tsx keeps working.
export type { AlgorithmRun, SearchRunnerState as RunnerState } from "./useSearchRunner";
export { useSearchRunner as useAlgorithmRunner } from "./useSearchRunner";
