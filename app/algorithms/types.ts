export type CellState = "default" | "current" | "match" | "mismatch" | "window" | "found";

export interface CellHighlight {
  index: number;
  state: CellState;
}

export interface SearchResult {
  matches: number[];
  comparisons: number;
  executionTime: number;
  auxiliaryData?: Record<string, unknown>;
}

export interface SearchStep {
  textIndex: number;
  patternIndex: number;
  comparison: string;
  isMatch: boolean;
  windowStart: number;
  highlightedCells: CellHighlight[];
  auxiliaryDataSnapshot?: Record<string, unknown>;
  explanation: string;
}

export interface SearchStrategy {
  name: string;
  shortName: string;
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  search(text: string, pattern: string): SearchResult;
  stepByStep(text: string, pattern: string): SearchStep[];
}
