"use client";

import { useState, useEffect, useCallback } from "react";
import { metricsStore, type ExecutionRecord } from "@/app/services/MetricsStore";
import { downloadCSV, downloadJSON } from "@/app/utils/csvExporter";

/** Reactive hook for the MetricsStore — re-renders whenever a new record is added. */
export function useMetrics() {
  const [records, setRecords] = useState<ExecutionRecord[]>(() => metricsStore.getAll());

  useEffect(() => {
    return metricsStore.subscribe((updated) => setRecords(updated));
  }, []);

  const clearHistory = useCallback(() => metricsStore.clear(), []);

  const exportCSV = useCallback(() => {
    downloadCSV(metricsStore.exportAsCSV(), "executions.csv");
  }, []);

  const exportJSON = useCallback(() => {
    downloadJSON(metricsStore.exportAsJSON(), "executions.json");
  }, []);

  const totalExecutions = records.length;
  const fastestAlgorithm = metricsStore.getFastestAlgorithm();
  const mostEfficientAlgorithm = metricsStore.getMostEfficientAlgorithm();
  const lastExecution = metricsStore.getLastExecution();

  const algorithms = [...new Set(records.map((r) => r.algorithm))];

  const avgTimeByAlgorithm = Object.fromEntries(
    algorithms.map((alg) => [alg, metricsStore.getAverageTime(alg)]),
  );

  const avgComparisonsByAlgorithm = Object.fromEntries(
    algorithms.map((alg) => [alg, metricsStore.getAverageComparisons(alg)]),
  );

  return {
    records,
    totalExecutions,
    fastestAlgorithm,
    mostEfficientAlgorithm,
    lastExecution,
    algorithms,
    avgTimeByAlgorithm,
    avgComparisonsByAlgorithm,
    clearHistory,
    exportCSV,
    exportJSON,
  };
}
