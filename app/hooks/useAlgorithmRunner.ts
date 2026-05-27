"use client";

import { useState, useCallback, useRef } from "react";
import {
  ALL_ALGORITHMS,
  ALGORITHM_MAP,
  type SearchResult,
  type SearchStep,
  type SearchStrategy,
} from "@/app/algorithms";

export interface AlgorithmRun {
  strategy: SearchStrategy;
  result: SearchResult;
}

export interface RunnerState {
  text: string;
  pattern: string;
  selectedAlgorithm: string;
  runs: AlgorithmRun[];
  steps: SearchStep[];
  isRunning: boolean;
  error: string | null;
}

export function useAlgorithmRunner() {
  const [state, setState] = useState<RunnerState>({
    text: "",
    pattern: "",
    selectedAlgorithm: "naive",
    runs: [],
    steps: [],
    isRunning: false,
    error: null,
  });

  const workerRef = useRef<Worker | null>(null);

  const setText = useCallback((text: string) => {
    setState((s) => ({ ...s, text, runs: [], steps: [], error: null }));
  }, []);

  const setPattern = useCallback((pattern: string) => {
    setState((s) => ({ ...s, pattern, runs: [], steps: [], error: null }));
  }, []);

  const setSelectedAlgorithm = useCallback((alg: string) => {
    setState((s) => ({ ...s, selectedAlgorithm: alg, runs: [], steps: [], error: null }));
  }, []);

  const runSingle = useCallback(
    (text: string, pattern: string, algorithmKey: string) => {
      if (!text.trim() || !pattern.trim()) {
        setState((s) => ({ ...s, error: "Texto e padrao nao podem estar vazios." }));
        return;
      }
      if (pattern.length > text.length) {
        setState((s) => ({ ...s, error: "O padrao nao pode ser maior que o texto." }));
        return;
      }

      const strategy = ALGORITHM_MAP[algorithmKey];
      if (!strategy) return;

      setState((s) => ({ ...s, isRunning: true, error: null, runs: [], steps: [] }));

      try {
        const result = strategy.search(text, pattern);
        setState((s) => ({
          ...s,
          isRunning: false,
          runs: [{ strategy, result }],
        }));
      } catch (e) {
        setState((s) => ({
          ...s,
          isRunning: false,
          error: e instanceof Error ? e.message : "Erro desconhecido.",
        }));
      }
    },
    []
  );

  const runAll = useCallback((text: string, pattern: string) => {
    if (!text.trim() || !pattern.trim()) {
      setState((s) => ({ ...s, error: "Texto e padrao nao podem estar vazios." }));
      return;
    }
    if (pattern.length > text.length) {
      setState((s) => ({ ...s, error: "O padrao nao pode ser maior que o texto." }));
      return;
    }

    setState((s) => ({ ...s, isRunning: true, error: null, runs: [], steps: [] }));

    try {
      const runs: AlgorithmRun[] = ALL_ALGORITHMS.map((strategy) => ({
        strategy,
        result: strategy.search(text, pattern),
      }));

      setState((s) => ({ ...s, isRunning: false, runs }));
    } catch (e) {
      setState((s) => ({
        ...s,
        isRunning: false,
        error: e instanceof Error ? e.message : "Erro desconhecido.",
      }));
    }
  }, []);

  const buildSteps = useCallback(
    (text: string, pattern: string, algorithmKey: string): SearchStep[] => {
      if (!text.trim() || !pattern.trim()) return [];
      const strategy = ALGORITHM_MAP[algorithmKey];
      if (!strategy) return [];
      // Cap step-by-step to avoid freezing for very large inputs
      const cappedText = text.slice(0, 500);
      return strategy.stepByStep(cappedText, pattern);
    },
    []
  );

  const clearResults = useCallback(() => {
    setState((s) => ({ ...s, runs: [], steps: [], error: null }));
  }, []);

  return {
    state,
    setText,
    setPattern,
    setSelectedAlgorithm,
    runSingle,
    runAll,
    buildSteps,
    clearResults,
  };
}
