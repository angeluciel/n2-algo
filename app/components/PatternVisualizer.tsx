"use client";

import { useMemo } from "react";
import { Box, Typography, Tooltip, Paper } from "@mui/material";
import type { CellState } from "@/app/algorithms";

const CELL_STATE_COLORS: Record<CellState, { bg: string; color: string; border: string }> = {
  idle:     { bg: "transparent",       color: "#9ca3af", border: "#374151" },
  active:   { bg: "#854d0e",           color: "#fef08a", border: "#ca8a04" },
  window:   { bg: "#1e3a5f",           color: "#93c5fd", border: "#2563eb" },
  match:    { bg: "#14532d",           color: "#86efac", border: "#16a34a" },
  mismatch: { bg: "#7f1d1d",           color: "#fca5a5", border: "#dc2626" },
  found:    { bg: "#14532d",           color: "#4ade80", border: "#22c55e" },
  skip:     { bg: "rgba(109,40,217,0.3)", color: "#c4b5fd", border: "#7c3aed" },
};

const CELL_LABELS: Record<CellState, string> = {
  idle: "Inativo",
  active: "Atual",
  window: "Janela",
  match: "Match",
  mismatch: "Mismatch",
  found: "Encontrado",
  skip: "Pulado",
};

const MAX_VISIBLE = 200;
const INDEX_STEP = 10;

interface PatternVisualizerProps {
  text: string;
  pattern: string;
  /** Map from text index to cell state — takes priority over matchIndices. */
  highlightMap?: Record<number, CellState>;
  windowStart?: number;
  matchIndices?: number[];
  showPattern?: boolean;
}

export function PatternVisualizer({
  text,
  pattern,
  highlightMap = {},
  windowStart,
  matchIndices = [],
  showPattern = false,
}: PatternVisualizerProps) {
  const displayText = text.slice(0, MAX_VISIBLE);

  const finalMap = useMemo<Record<number, CellState>>(() => {
    const map: Record<number, CellState> = {};
    for (const start of matchIndices) {
      for (let k = start; k < start + pattern.length && k < displayText.length; k++) {
        map[k] = "found";
      }
    }
    for (const [idx, state] of Object.entries(highlightMap)) {
      const i = parseInt(idx);
      if (i < MAX_VISIBLE) map[i] = state as CellState;
    }
    return map;
  }, [highlightMap, matchIndices, pattern.length, displayText.length]);

  if (!text) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Insira um texto para visualizar.
        </Typography>
      </Paper>
    );
  }

  const usedStates = new Set<CellState>(Object.values(finalMap));

  return (
    <Box>
      {/* Legend */}
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 1.5 }}>
        {(Object.keys(CELL_STATE_COLORS) as CellState[])
          .filter((k) => k !== "idle" && (usedStates.has(k) || k === "active" || k === "window" || k === "match" || k === "mismatch" || k === "found"))
          .map((state) => (
            <Box key={state} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Box
                sx={{
                  width: 12, height: 12,
                  bgcolor: CELL_STATE_COLORS[state].bg,
                  border: `1px solid ${CELL_STATE_COLORS[state].border}`,
                  borderRadius: 0.5,
                }}
              />
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {CELL_LABELS[state]}
              </Typography>
            </Box>
          ))}
      </Box>

      {/* Grid with horizontal scroll */}
      <Box
        sx={{
          overflowX: "auto", pb: 1,
          "&::-webkit-scrollbar": { height: 6 },
          "&::-webkit-scrollbar-thumb": { bgcolor: "primary.dark", borderRadius: 3 },
        }}
      >
        {/* Index labels */}
        <Box sx={{ display: "flex", mb: 0.25, minWidth: "max-content" }}>
          {displayText.split("").map((_, i) => (
            <Box
              key={i}
              sx={{
                width: 22, flexShrink: 0, textAlign: "center",
                fontSize: "0.55rem", fontFamily: "var(--font-geist-mono)",
                color: i % INDEX_STEP === 0 ? "primary.light" : "transparent",
                userSelect: "none",
              }}
            >
              {i % INDEX_STEP === 0 ? i : ""}
            </Box>
          ))}
        </Box>

        {/* Character cells */}
        <Box sx={{ display: "flex", minWidth: "max-content" }}>
          {displayText.split("").map((char, i) => {
            const state = finalMap[i] ?? "idle";
            const colors = CELL_STATE_COLORS[state];
            return (
              <Tooltip key={i} title={`[${i}] '${char === " " ? "espaço" : char}'`} placement="top" arrow>
                <Box
                  sx={{
                    width: 22, height: 26, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    bgcolor: colors.bg, border: `1px solid ${colors.border}`,
                    color: colors.color, fontFamily: "var(--font-geist-mono)", fontSize: "0.75rem",
                    cursor: "default", transition: "background-color 0.15s, border-color 0.15s",
                    userSelect: "none", mx: "0.5px", borderRadius: 0.5,
                  }}
                >
                  {char === " " ? "·" : char}
                </Box>
              </Tooltip>
            );
          })}
        </Box>

        {/* Pattern row in step mode */}
        {showPattern && typeof windowStart === "number" && pattern && (
          <Box sx={{ display: "flex", mt: 0.5, minWidth: "max-content" }}>
            {Array.from({ length: windowStart }).map((_, i) => (
              <Box key={i} sx={{ width: 22, flexShrink: 0, mx: "0.5px" }} />
            ))}
            {pattern.split("").map((char, j) => {
              const textIdx = windowStart + j;
              const state = finalMap[textIdx] ?? "window";
              const colors = CELL_STATE_COLORS[state];
              return (
                <Box
                  key={j}
                  sx={{
                    width: 22, height: 22, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    bgcolor: colors.bg, border: `1px solid ${colors.border}`,
                    color: colors.color, fontFamily: "var(--font-geist-mono)", fontSize: "0.7rem",
                    mx: "0.5px", borderRadius: 0.5, opacity: 0.85,
                  }}
                >
                  {char === " " ? "·" : char}
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {text.length > MAX_VISIBLE && (
        <Typography variant="caption" sx={{ display: "block", mt: 0.5, color: "text.secondary" }}>
          Exibindo primeiros {MAX_VISIBLE} de {text.length} caracteres.
        </Typography>
      )}
    </Box>
  );
}
