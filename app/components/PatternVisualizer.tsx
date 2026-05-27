"use client";

import { useMemo } from "react";
import { Box, Typography, Tooltip, Paper } from "@mui/material";
import type { CellHighlight, CellState } from "@/app/algorithms";

const CELL_STATE_COLORS: Record<CellState, { bg: string; color: string; border: string }> = {
  default: { bg: "transparent", color: "#9ca3af", border: "#374151" },
  current: { bg: "#854d0e", color: "#fef08a", border: "#ca8a04" },
  match: { bg: "#14532d", color: "#86efac", border: "#16a34a" },
  mismatch: { bg: "#7f1d1d", color: "#fca5a5", border: "#dc2626" },
  window: { bg: "#1e3a5f", color: "#93c5fd", border: "#2563eb" },
  found: { bg: "#14532d", color: "#4ade80", border: "#22c55e" },
};

const MAX_VISIBLE = 200;
const INDEX_STEP = 10;

interface PatternVisualizerProps {
  text: string;
  pattern: string;
  highlights?: CellHighlight[];
  windowStart?: number;
  matchIndices?: number[];
  showPattern?: boolean;
}

export function PatternVisualizer({
  text,
  pattern,
  highlights = [],
  windowStart,
  matchIndices = [],
  showPattern = false,
}: PatternVisualizerProps) {
  const displayText = text.slice(0, MAX_VISIBLE);

  const highlightMap = useMemo(() => {
    const map = new Map<number, CellState>();
    // First apply match indices as "found"
    matchIndices.forEach((start) => {
      for (let k = start; k < start + pattern.length && k < displayText.length; k++) {
        map.set(k, "found");
      }
    });
    // Then override with step highlights
    highlights.forEach(({ index, state }) => {
      if (index < MAX_VISIBLE) map.set(index, state);
    });
    return map;
  }, [highlights, matchIndices, pattern.length, displayText.length]);

  const cells = useMemo(
    () =>
      displayText.split("").map((char, i) => {
        const state = highlightMap.get(i) ?? "default";
        const colors = CELL_STATE_COLORS[state];
        return { char, i, state, colors };
      }),
    [displayText, highlightMap]
  );

  if (!text) {
    return (
      <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Insira um texto para visualizar.
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Legend */}
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 1.5 }}>
        {(Object.entries(CELL_STATE_COLORS) as [CellState, (typeof CELL_STATE_COLORS)[CellState]][])
          .filter(([k]) => k !== "default")
          .map(([state, colors]) => (
            <Box key={state} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  bgcolor: colors.bg,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 0.5,
                }}
              />
              <Typography variant="caption" sx={{ textTransform: "capitalize", color: "text.secondary" }}>
                {state === "current"
                  ? "Atual"
                  : state === "match"
                  ? "Match"
                  : state === "mismatch"
                  ? "Mismatch"
                  : state === "window"
                  ? "Janela"
                  : "Encontrado"}
              </Typography>
            </Box>
          ))}
      </Box>

      {/* Grid container with horizontal scroll */}
      <Box
        sx={{
          overflowX: "auto",
          pb: 1,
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
                width: 22,
                flexShrink: 0,
                textAlign: "center",
                fontSize: "0.55rem",
                fontFamily: "var(--font-geist-mono)",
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
          {cells.map(({ char, i, colors }) => (
            <Tooltip
              key={i}
              title={`[${i}] '${char === " " ? "espaço" : char}'`}
              placement="top"
              arrow
            >
              <Box
                sx={{
                  width: 22,
                  height: 26,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: colors.bg,
                  border: `1px solid ${colors.border}`,
                  color: colors.color,
                  fontFamily: "var(--font-geist-mono)",
                  fontSize: "0.75rem",
                  cursor: "default",
                  transition: "background-color 0.15s, border-color 0.15s",
                  userSelect: "none",
                  mx: "0.5px",
                  borderRadius: 0.5,
                }}
              >
                {char === " " ? "·" : char}
              </Box>
            </Tooltip>
          ))}
        </Box>

        {/* Pattern row when in step mode */}
        {showPattern && typeof windowStart === "number" && pattern && (
          <Box sx={{ display: "flex", mt: 0.5, minWidth: "max-content" }}>
            {/* Offset spacer */}
            {Array.from({ length: windowStart }).map((_, i) => (
              <Box key={i} sx={{ width: 22, flexShrink: 0, mx: "0.5px" }} />
            ))}
            {/* Pattern chars */}
            {pattern.split("").map((char, j) => {
              const textIdx = windowStart + j;
              const hl = highlights.find((h) => h.index === textIdx);
              const state = hl ? hl.state : "window";
              const colors = CELL_STATE_COLORS[state];
              return (
                <Box
                  key={j}
                  sx={{
                    width: 22,
                    height: 22,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: colors.bg,
                    border: `1px solid ${colors.border}`,
                    color: colors.color,
                    fontFamily: "var(--font-geist-mono)",
                    fontSize: "0.7rem",
                    mx: "0.5px",
                    borderRadius: 0.5,
                    opacity: 0.85,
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
