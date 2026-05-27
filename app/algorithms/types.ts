// ──────────────────────────────────────────────────────────────────────────────
// Core domain types for the string-search explorer.
// Algorithms live in algorithms/, UI lives in components/ — no cross-imports.
// ──────────────────────────────────────────────────────────────────────────────

/** Visual state of a single character cell during step-by-step animation. */
export type CellState =
  | "idle"       // not involved in the current step
  | "active"     // character currently being compared
  | "window"     // inside the comparison window but not the active cell
  | "match"      // character matched so far in this window
  | "mismatch"   // character that caused a mismatch
  | "found"      // confirmed full match
  | "skip";      // position skipped by a heuristic (e.g., Boyer-Moore bad-char)

/** Structured data produced by preprocessing steps (LPS, bad-char table, hash). */
export interface AuxiliaryData {
  type: "lps" | "badchar" | "hash" | "none";
  label: string;
  data: Record<string, unknown>;
}

/** Result returned by a single algorithm execution. */
export interface SearchResult {
  algorithm: string;
  matches: number[];
  comparisons: number;
  executionTimeMs: number;
  textLength: number;
  patternLength: number;
  auxiliaryData?: AuxiliaryData;
  /** OpenTelemetry trace ID (hex string). */
  traceId?: string;
  /** OpenTelemetry span ID (hex string). */
  spanId?: string;
}

/** One animation frame in the step-by-step visualisation. */
export interface SearchStep {
  stepNumber: number;
  textIndex: number;
  patternIndex: number;
  windowStart: number;
  isMatch: boolean;
  /** True only on the step that confirms a full pattern match. */
  isFullMatch: boolean;
  /** Map from text index → CellState for that animation frame. */
  highlightMap: Record<number, CellState>;
  explanation: string;
  comparisonsAtStep: number;
  auxiliarySnapshot?: AuxiliaryData;
}

/** Strategy interface every algorithm must implement. */
export interface SearchStrategy {
  readonly name: string;
  readonly shortName: string;
  readonly timeComplexityBest: string;
  readonly timeComplexityAvg: string;
  readonly timeComplexityWorst: string;
  /** Convenience field for display components (usually worst-case). */
  readonly timeComplexity: string;
  readonly spaceComplexity: string;
  readonly description: string;

  search(text: string, pattern: string): SearchResult;
  stepByStep(text: string, pattern: string): SearchStep[];
  preprocess?(pattern: string): AuxiliaryData;
}
