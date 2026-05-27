"use client";

import { useState, useCallback } from "react";
import {
  Box, Button, Typography, LinearProgress, Card, CardContent, Chip, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Alert,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { TextGenerators, BENCHMARK_SIZES } from "@/app/utils/textGenerators";
import { ALL_ALGORITHMS, SearchContext } from "@/app/algorithms";
import { getComplexityBounds, formatAnalysis } from "@/app/utils/complexityCalculator";
import type { SearchResult } from "@/app/algorithms";

const MONO = "var(--font-geist-mono)";

interface BenchmarkResult {
  algorithm: string;
  size: number;
  generatorLabel: string;
  executionTimeMs: number;
  comparisons: number;
  matches: number;
  efficiencyPct: number;
}

export function BenchmarkRunner() {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [analysisLines, setAnalysisLines] = useState<string[]>([]);

  const generators = [
    TextGenerators.randomWithRarePattern,
    TextGenerators.repetitiveWorstCase,
    TextGenerators.dnaSample,
    TextGenerators.portugueseText,
  ];

  const totalSteps = BENCHMARK_SIZES.length * generators.length * ALL_ALGORITHMS.length;

  const runBenchmark = useCallback(async () => {
    setRunning(true);
    setProgress(0);
    setResults([]);
    setAnalysisLines([]);

    const allResults: BenchmarkResult[] = [];
    let step = 0;

    for (const size of BENCHMARK_SIZES) {
      for (const gen of generators) {
        const sample = gen(size);
        const runMap: Record<string, SearchResult> = {};

        for (const strategy of ALL_ALGORITHMS) {
          // Yield to the event loop so the UI updates
          await new Promise<void>((r) => setTimeout(r, 0));

          const ctx = new SearchContext(strategy);
          const result = await ctx.execute(sample.text, sample.pattern);
          runMap[strategy.name] = result;

          const bounds = getComplexityBounds(strategy.name, result.textLength, result.patternLength, result.comparisons);

          allResults.push({
            algorithm: strategy.shortName,
            size,
            generatorLabel: sample.label,
            executionTimeMs: result.executionTimeMs,
            comparisons: result.comparisons,
            matches: result.matches.length,
            efficiencyPct: Math.round(bounds.efficiency * 100),
          });

          step++;
          setProgress(Math.round((step / totalSteps) * 100));
        }

        // Build analysis for the largest size
        if (size === 10_000) {
          const naiveResult = runMap[ALL_ALGORITHMS[0].name];
          const kmpResult = runMap[ALL_ALGORITHMS[2].name];
          if (naiveResult && kmpResult) {
            const lines = formatAnalysis(
              ALL_ALGORITHMS[2].name,
              kmpResult.textLength,
              kmpResult.patternLength,
              kmpResult.comparisons,
              naiveResult.comparisons,
            );
            setAnalysisLines(lines);
          }
        }
      }
    }

    setResults(allResults);
    setRunning(false);
    setProgress(100);
  }, [totalSteps]);

  const sortedResults = [...results].sort((a, b) => a.size - b.size || a.algorithm.localeCompare(b.algorithm));

  // Find the fastest algorithm for the largest size
  const biggestSize = BENCHMARK_SIZES[BENCHMARK_SIZES.length - 1];
  const biggestResults = results.filter((r) => r.size === biggestSize);
  const fastestBig = biggestResults.length > 0
    ? biggestResults.reduce((best, r) => r.executionTimeMs < best.executionTimeMs ? r : best)
    : null;

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<PlayArrowIcon />}
          onClick={runBenchmark}
          disabled={running}
        >
          {running ? "Executando…" : "Executar Benchmark Completo"}
        </Button>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {totalSteps} execuções no total
        </Typography>
      </Box>

      {running && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>Progresso</Typography>
            <Typography variant="caption" sx={{ fontFamily: MONO }}>{progress}%</Typography>
          </Box>
          <LinearProgress variant="determinate" value={progress} />
        </Box>
      )}

      {fastestBig && (
        <Alert severity="success" sx={{ mb: 2 }}>
          <strong>Algoritmo recomendado para {biggestSize.toLocaleString()} chars:</strong>{" "}
          {fastestBig.algorithm} — {fastestBig.executionTimeMs.toFixed(3)}ms (em média o mais rápido neste conjunto)
        </Alert>
      )}

      {sortedResults.length > 0 && (
        <TableContainer component={Paper} variant="outlined" sx={{ mb: 2, maxHeight: 300 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ bgcolor: "rgba(124,58,237,0.12)" }}>
                <TableCell sx={{ fontWeight: 700 }}>Algoritmo</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Gerador</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Tamanho</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Tempo (ms)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Comparações</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Eficiência</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedResults.map((r, i) => (
                <TableRow key={i} sx={{ "&:last-child td": { border: 0 } }}>
                  <TableCell><Chip label={r.algorithm} size="small" color="primary" variant="outlined" /></TableCell>
                  <TableCell><Typography variant="caption" sx={{ color: "text.secondary" }}>{r.generatorLabel}</Typography></TableCell>
                  <TableCell align="right"><Typography variant="caption" sx={{ fontFamily: MONO }}>{r.size.toLocaleString()}</Typography></TableCell>
                  <TableCell align="right"><Typography variant="caption" sx={{ fontFamily: MONO, color: "secondary.light" }}>{r.executionTimeMs.toFixed(3)}</Typography></TableCell>
                  <TableCell align="right"><Typography variant="caption" sx={{ fontFamily: MONO }}>{r.comparisons.toLocaleString()}</Typography></TableCell>
                  <TableCell align="right">
                    <Chip label={`${r.efficiencyPct}%`} size="small" color={r.efficiencyPct < 30 ? "success" : r.efficiencyPct < 70 ? "warning" : "error"} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {analysisLines.length > 0 && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>Análise Teórica vs Prática (10k chars)</Typography>
            <Box
              component="pre"
              sx={{ fontFamily: MONO, fontSize: "0.72rem", color: "secondary.light", m: 0, whiteSpace: "pre-wrap", lineHeight: 1.8 }}
            >
              {analysisLines.join("\n")}
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
