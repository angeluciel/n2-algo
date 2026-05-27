"use client";

import { useState, useCallback } from "react";
import {
  ALL_ALGORITHMS,
  ALGORITHM_MAP,
  SearchContext,
  type SearchResult,
  type SearchStep,
  type SearchStrategy,
} from "@/app/algorithms";

export interface AlgorithmRun {
  strategy: SearchStrategy;
  result: SearchResult;
}

export interface SearchRunnerState {
  text: string;
  pattern: string;
  selectedAlgorithm: string;
  runs: AlgorithmRun[];
  steps: SearchStep[];
  isRunning: boolean;
  error: string | null;
}

/** Hook that drives the main algorithm explorer page. Uses SearchContext for OTel instrumentation. */
export function useSearchRunner() {
  const [state, setState] = useState<SearchRunnerState>({
    text: "",
    pattern: "",
    selectedAlgorithm: "naive",
    runs: [],
    steps: [],
    isRunning: false,
    error: null,
  });

  const setText = useCallback((text: string) => {
    setState((s) => ({ ...s, text, runs: [], steps: [], error: null }));
  }, []);

  const setPattern = useCallback((pattern: string) => {
    setState((s) => ({ ...s, pattern, runs: [], steps: [], error: null }));
  }, []);

  const setSelectedAlgorithm = useCallback((alg: string) => {
    setState((s) => ({ ...s, selectedAlgorithm: alg, runs: [], steps: [], error: null }));
  }, []);

  const validate = (text: string, pattern: string): string | null => {
    if (!text.trim() || !pattern.trim()) return "Texto e padrão não podem estar vazios.";
    if (pattern.length > text.length) return "O padrão não pode ser maior que o texto.";
    return null;
  };

  const runSingle = useCallback(async (text: string, pattern: string, algorithmKey: string) => {
    const err = validate(text, pattern);
    if (err) { setState((s) => ({ ...s, error: err })); return; }

    const strategy = ALGORITHM_MAP[algorithmKey];
    if (!strategy) return;

    setState((s) => ({ ...s, isRunning: true, error: null, runs: [], steps: [] }));

    try {
      const ctx = new SearchContext(strategy);
      const result = await ctx.execute(text, pattern);
      setState((s) => ({ ...s, isRunning: false, runs: [{ strategy, result }] }));
    } catch (e) {
      setState((s) => ({ ...s, isRunning: false, error: e instanceof Error ? e.message : "Erro desconhecido." }));
    }
  }, []);

  const runAll = useCallback(async (text: string, pattern: string) => {
    const err = validate(text, pattern);
    if (err) { setState((s) => ({ ...s, error: err })); return; }

    setState((s) => ({ ...s, isRunning: true, error: null, runs: [], steps: [] }));

    try {
      const runs: AlgorithmRun[] = [];
      for (const strategy of ALL_ALGORITHMS) {
        const ctx = new SearchContext(strategy);
        const result = await ctx.execute(text, pattern);
        runs.push({ strategy, result });
      }
      setState((s) => ({ ...s, isRunning: false, runs }));
    } catch (e) {
      setState((s) => ({ ...s, isRunning: false, error: e instanceof Error ? e.message : "Erro desconhecido." }));
    }
  }, []);

  const buildSteps = useCallback((text: string, pattern: string, algorithmKey: string): SearchStep[] => {
    if (!text.trim() || !pattern.trim()) return [];
    const strategy = ALGORITHM_MAP[algorithmKey];
    if (!strategy) return [];
    const cappedText = text.slice(0, 500);
    const ctx = new SearchContext(strategy);
    return ctx.buildSteps(cappedText, pattern);
  }, []);

  const clearResults = useCallback(() => {
    setState((s) => ({ ...s, runs: [], steps: [], error: null }));
  }, []);

  return { state, setText, setPattern, setSelectedAlgorithm, runSingle, runAll, buildSteps, clearResults };
}
