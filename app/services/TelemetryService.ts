"use client";

// ──────────────────────────────────────────────────────────────────────────────
// TelemetryService — thin façade over lib/otel that the algorithm layer uses.
// Provides traces, metrics, and structured logging in one place.
// ──────────────────────────────────────────────────────────────────────────────

import { getTracer, type OtelSpan } from "@/app/lib/otel/tracer";
import { getMeter, type Counter, type Histogram } from "@/app/lib/otel/metrics";
import { logService } from "./LogService";
import type { SearchResult, SearchStep } from "@/app/algorithms/types";

export class TelemetryService {
  private readonly tracer = getTracer();
  private readonly meter = getMeter();

  // ── Metric instruments ─────────────────────────────────────────────────────
  private readonly execCounter: Counter;
  private readonly durationHist: Histogram;
  private readonly comparisonHist: Histogram;
  private readonly matchCounter: Counter;
  private readonly textLenHist: Histogram;
  private readonly patternLenHist: Histogram;
  private activeSearches = 0;

  constructor() {
    this.execCounter = this.meter.createCounter("search.executions.total");
    this.durationHist = this.meter.createHistogram("search.duration.ms");
    this.comparisonHist = this.meter.createHistogram("search.comparisons.count");
    this.matchCounter = this.meter.createCounter("search.matches.found");
    this.textLenHist = this.meter.createHistogram("search.text.length");
    this.patternLenHist = this.meter.createHistogram("search.pattern.length");
  }

  // ── Traces ─────────────────────────────────────────────────────────────────

  startSearchSpan(
    algorithmName: string,
    textLength: number,
    patternLength: number,
  ): OtelSpan {
    const span = this.tracer.startSpan(`search.${algorithmName}`);
    this.tracer.addEvent(span, "search.start", {
      "search.algorithm": algorithmName,
      "search.text.length": textLength,
      "search.pattern.length": patternLength,
    });
    this.activeSearches++;
    return span;
  }

  endSearchSpan(span: OtelSpan, result: SearchResult): void {
    this.tracer.endSpan(span, {
      "search.algorithm": result.algorithm,
      "search.text.length": result.textLength,
      "search.pattern.length": result.patternLength,
      "search.matches.count": result.matches.length,
      "search.comparisons": result.comparisons,
      "search.duration_ms": result.executionTimeMs,
      "search.efficiency_ratio":
        result.comparisons / Math.max(result.textLength * result.patternLength, 1),
      "code.function": "search",
      "code.namespace": result.algorithm,
    });
    this.activeSearches = Math.max(0, this.activeSearches - 1);
  }

  recordStepSpan(parentSpan: OtelSpan, step: SearchStep): void {
    const s = this.tracer.startSpan("search.step", parentSpan);
    this.tracer.endSpan(s, {
      "step.number": step.stepNumber,
      "step.text_index": step.textIndex,
      "step.pattern_index": step.patternIndex,
      "step.is_match": step.isMatch,
      "step.is_full_match": step.isFullMatch,
      "step.comparisons_so_far": step.comparisonsAtStep,
    });
  }

  // ── Metrics ────────────────────────────────────────────────────────────────

  recordSearchExecution(algorithmName: string, durationMs: number, comparisons: number): void {
    const labels = { algorithm: algorithmName };
    this.execCounter.add(1, labels);
    this.durationHist.record(durationMs, labels);
    this.comparisonHist.record(comparisons, labels);
  }

  recordTextMetrics(textLength: number, patternLength: number, matchCount: number, algorithm: string): void {
    const labels = { algorithm };
    this.textLenHist.record(textLength, labels);
    this.patternLenHist.record(patternLength, labels);
    this.matchCounter.add(matchCount, labels);
  }

  getActiveSearchCount(): number {
    return this.activeSearches;
  }

  // ── Structured logs ────────────────────────────────────────────────────────

  logSearchStart(algorithm: string, textLength: number, patternLength: number): void {
    logService.info("search.start", { algorithm, text_len: textLength, pattern_len: patternLength });
  }

  logSearchComplete(result: SearchResult): void {
    logService.info("search.complete", {
      algorithm: result.algorithm,
      duration_ms: result.executionTimeMs.toFixed(3),
      comparisons: result.comparisons,
      matches: result.matches.length,
    });
  }

  logSearchError(algorithm: string, error: Error): void {
    logService.error("search.error", { algorithm, message: error.message });
  }

  logStepByStepStart(algorithm: string, totalSteps: number): void {
    logService.debug("step_by_step.start", { algorithm, total_steps: totalSteps });
  }
}

// ── Singleton ──────────────────────────────────────────────────────────────────
export const telemetryService = new TelemetryService();
