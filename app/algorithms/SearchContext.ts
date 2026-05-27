"use client";

// ──────────────────────────────────────────────────────────────────────────────
// SearchContext — Strategy runner with integrated OpenTelemetry observability.
// The context owns the telemetry lifecycle so algorithm classes stay pure.
// ──────────────────────────────────────────────────────────────────────────────

import type { SearchStrategy, SearchResult, SearchStep } from "./types";
import { telemetryService } from "@/app/services/TelemetryService";
import { metricsStore } from "@/app/services/MetricsStore";

export class SearchContext {
  private strategy: SearchStrategy;

  constructor(strategy: SearchStrategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy: SearchStrategy): void {
    this.strategy = strategy;
  }

  getStrategy(): SearchStrategy {
    return this.strategy;
  }

  /**
   * Executes the current strategy with full OTel instrumentation.
   * Persists the execution record to MetricsStore.
   */
  async execute(text: string, pattern: string): Promise<SearchResult> {
    const alg = this.strategy.name;

    telemetryService.logSearchStart(alg, text.length, pattern.length);
    const span = telemetryService.startSearchSpan(alg, text.length, pattern.length);

    try {
      const result = this.strategy.search(text, pattern);

      // Attach trace context to result
      result.traceId = span.traceId;
      result.spanId = span.spanId;

      telemetryService.endSearchSpan(span, result);
      telemetryService.recordSearchExecution(alg, result.executionTimeMs, result.comparisons);
      telemetryService.recordTextMetrics(text.length, pattern.length, result.matches.length, alg);
      telemetryService.logSearchComplete(result);

      metricsStore.add({
        timestamp: new Date(),
        algorithm: alg,
        textLength: text.length,
        patternLength: pattern.length,
        executionTimeMs: result.executionTimeMs,
        comparisons: result.comparisons,
        matchesCount: result.matches.length,
        traceId: result.traceId ?? "",
        spanId: result.spanId ?? "",
      });

      return result;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      telemetryService.logSearchError(alg, err);
      throw err;
    }
  }

  /**
   * Executes all provided strategies in sequence, each with its own child span.
   */
  async executeAll(
    strategies: SearchStrategy[],
    text: string,
    pattern: string,
  ): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    for (const strategy of strategies) {
      const ctx = new SearchContext(strategy);
      results.push(await ctx.execute(text, pattern));
    }
    return results;
  }

  /**
   * Runs stepByStep and logs telemetry for the visualisation start.
   */
  buildSteps(text: string, pattern: string): SearchStep[] {
    const steps = this.strategy.stepByStep(text, pattern);
    telemetryService.logStepByStepStart(this.strategy.name, steps.length);
    return steps;
  }
}
