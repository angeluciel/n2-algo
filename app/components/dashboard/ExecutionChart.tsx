"use client";

import { useMemo } from "react";
import { Box, Card, CardContent, Typography, Paper } from "@mui/material";
import type { ExecutionRecord } from "@/app/services/MetricsStore";

const ALG_COLORS: Record<string, string> = {
  "Busca Ingênua (Naive)": "#ef4444",
  "Rabin-Karp":             "#f59e0b",
  "Knuth-Morris-Pratt (KMP)": "#06b6d4",
  "Boyer-Moore (Bad Character)": "#8b5cf6",
};

function colorFor(alg: string): string {
  return ALG_COLORS[alg] ?? "#9ca3af";
}

interface BarChartProps {
  data: { label: string; value: number; color: string }[];
  unit?: string;
  maxValue?: number;
}

function HorizontalBarChart({ data, unit = "", maxValue }: BarChartProps) {
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
      {data.map((d) => (
        <Box key={d.label}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.25 }}>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>{d.label}</Typography>
            <Typography variant="caption" sx={{ fontFamily: "var(--font-geist-mono)", color: d.color }}>
              {d.value.toFixed(3)}{unit}
            </Typography>
          </Box>
          <Box sx={{ height: 12, bgcolor: "rgba(255,255,255,0.06)", borderRadius: 1, overflow: "hidden" }}>
            <Box sx={{ height: "100%", width: `${(d.value / max) * 100}%`, bgcolor: d.color, borderRadius: 1, transition: "width 0.5s" }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

interface LineChartProps {
  series: { label: string; data: number[]; color: string }[];
  labels?: string[];
}

function MiniLineChart({ series, labels = [] }: LineChartProps) {
  const allValues = series.flatMap((s) => s.data);
  const maxV = Math.max(...allValues, 0.001);
  const W = 320;
  const H = 80;
  const pts = series[0]?.data.length ?? 0;
  if (pts < 2) {
    return (
      <Box sx={{ height: H, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>Mais execuções necessárias</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ overflowX: "auto" }}>
      <svg width={Math.max(W, pts * 20)} height={H} viewBox={`0 0 ${Math.max(W, pts * 20)} ${H}`}>
        {series.map((s) => {
          const step = Math.max(W, pts * 20) / (pts - 1);
          const points = s.data.map((v, i) => `${i * step},${H - (v / maxV) * (H - 4) - 2}`).join(" ");
          return (
            <g key={s.label}>
              <polyline points={points} fill="none" stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              {s.data.map((v, i) => (
                <circle key={i} cx={i * step} cy={H - (v / maxV) * (H - 4) - 2} r={3} fill={s.color} />
              ))}
            </g>
          );
        })}
        {labels.slice(-pts).map((l, i) => (
          <text key={i} x={i * (Math.max(W, pts * 20) / (pts - 1))} y={H} fontSize={9} fill="#6b7280" textAnchor="middle">{l}</text>
        ))}
      </svg>
    </Box>
  );
}

interface ExecutionChartProps {
  records: ExecutionRecord[];
}

export function ExecutionChart({ records }: ExecutionChartProps) {
  const algorithms = useMemo(() => [...new Set(records.map((r) => r.algorithm))], [records]);

  const avgTimeData = useMemo(() =>
    algorithms.map((alg) => {
      const recs = records.filter((r) => r.algorithm === alg);
      const avg = recs.reduce((s, r) => s + r.executionTimeMs, 0) / recs.length;
      return { label: alg.split(" ")[0] + (alg.includes("(") ? " " + alg.match(/\(([^)]+)\)/)?.[1]?.slice(0, 3) : ""), value: avg, color: colorFor(alg) };
    }),
    [algorithms, records],
  );

  const avgCompData = useMemo(() =>
    algorithms.map((alg) => {
      const recs = records.filter((r) => r.algorithm === alg);
      const avg = recs.reduce((s, r) => s + r.comparisons, 0) / recs.length;
      return { label: alg.split(" ")[0], value: avg, color: colorFor(alg) };
    }),
    [algorithms, records],
  );

  const recentRecords = records.slice(-20);
  const historySeries = useMemo(() =>
    algorithms.map((alg) => ({
      label: alg,
      color: colorFor(alg),
      data: recentRecords.filter((r) => r.algorithm === alg).map((r) => r.executionTimeMs),
    })).filter((s) => s.data.length > 1),
    [algorithms, recentRecords],
  );

  const isEmpty = records.length === 0;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {isEmpty ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>Nenhuma execução registrada</Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Execute buscas na página principal para ver gráficos aqui.
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>Tempo Médio por Algoritmo (ms)</Typography>
              <HorizontalBarChart data={avgTimeData} unit=" ms" />
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>Comparações Médias por Algoritmo</Typography>
              <HorizontalBarChart data={avgCompData} unit="" />
            </CardContent>
          </Card>

          {historySeries.length > 0 && (
            <Card variant="outlined" sx={{ gridColumn: { md: "span 2" } }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Histórico de Execuções (ms)</Typography>
                  <Box sx={{ display: "flex", gap: 1.5 }}>
                    {historySeries.map((s) => (
                      <Box key={s.label} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Box sx={{ width: 10, height: 3, bgcolor: s.color, borderRadius: 1 }} />
                        <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.6rem" }}>
                          {s.label.split(" ")[0]}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
                <MiniLineChart series={historySeries} />
              </CardContent>
            </Card>
          )}
        </Box>
      )}
    </Box>
  );
}
