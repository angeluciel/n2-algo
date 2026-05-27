"use client";

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography,
} from "@mui/material";
import type { AlgorithmRun } from "@/app/hooks/useAlgorithmRunner";

const MONO = "var(--font-geist-mono)";

interface ComparisonTableProps {
  runs: AlgorithmRun[];
  text: string;
  pattern: string;
}

export function ComparisonTable({ runs, text, pattern }: ComparisonTableProps) {
  if (runs.length < 2) return null;

  const n = text.length;
  const m = pattern.length;
  const maxTheoretical = n * m;

  const fastestTime = Math.min(...runs.map((r) => r.result.executionTime));
  const slowestTime = Math.max(...runs.map((r) => r.result.executionTime));
  const fewestComparisons = Math.min(...runs.map((r) => r.result.comparisons));
  const mostComparisons = Math.max(...runs.map((r) => r.result.comparisons));

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
        Comparacao entre algoritmos (n={n}, m={m})
      </Typography>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "rgba(124,58,237,0.12)" }}>
              <TableCell sx={{ fontWeight: 700 }}>Algoritmo</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Tempo (ms)
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                Comparacoes
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                vs Teorico max
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>
                Ocorrencias
              </TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Complexidade</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run) => {
              const isFastest = run.result.executionTime === fastestTime;
              const isSlowest =
                run.result.executionTime === slowestTime && slowestTime !== fastestTime;
              const isFewest = run.result.comparisons === fewestComparisons;
              const isMost =
                run.result.comparisons === mostComparisons && mostComparisons !== fewestComparisons;
              const efficiency =
                maxTheoretical > 0
                  ? Math.round((run.result.comparisons / maxTheoretical) * 100)
                  : 0;

              return (
                <TableRow
                  key={run.strategy.shortName}
                  sx={{
                    bgcolor: isFastest
                      ? "rgba(34,197,94,0.06)"
                      : isSlowest
                      ? "rgba(239,68,68,0.06)"
                      : "transparent",
                    "&:last-child td": { border: 0 },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontFamily: MONO }}
                      >
                        {run.strategy.shortName}
                      </Typography>
                      {isFastest && (
                        <Chip
                          label="Mais rapido"
                          size="small"
                          color="success"
                          sx={{ fontSize: "0.6rem" }}
                        />
                      )}
                      {isSlowest && (
                        <Chip
                          label="Mais lento"
                          size="small"
                          color="error"
                          sx={{ fontSize: "0.6rem" }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: MONO,
                        color: isFastest
                          ? "success.light"
                          : isSlowest
                          ? "error.light"
                          : "text.primary",
                      }}
                    >
                      {run.result.executionTime.toFixed(3)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 0.5,
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: MONO,
                          color: isFewest
                            ? "success.light"
                            : isMost
                            ? "error.light"
                            : "text.primary",
                        }}
                      >
                        {run.result.comparisons.toLocaleString()}
                      </Typography>
                      {isFewest && (
                        <Chip
                          label="min"
                          size="small"
                          color="success"
                          sx={{ fontSize: "0.6rem" }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        justifyContent: "flex-end",
                      }}
                    >
                      <Box
                        sx={{
                          height: 8,
                          width: `${efficiency}%`,
                          minWidth: 2,
                          maxWidth: 80,
                          bgcolor:
                            efficiency < 30
                              ? "success.dark"
                              : efficiency < 70
                              ? "warning.dark"
                              : "error.dark",
                          borderRadius: 1,
                        }}
                      />
                      <Typography variant="caption" sx={{ fontFamily: MONO }}>
                        {efficiency}%
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={run.result.matches.length}
                      size="small"
                      color={run.result.matches.length > 0 ? "primary" : "default"}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="caption"
                      sx={{ fontFamily: MONO, color: "primary.light" }}
                    >
                      {run.strategy.timeComplexity}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
        "vs Teorico max" = comparacoes / (n x m) = {maxTheoretical.toLocaleString()} — quanto menor, melhor.
      </Typography>
    </Box>
  );
}
