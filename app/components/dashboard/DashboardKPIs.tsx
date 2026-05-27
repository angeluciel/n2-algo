"use client";

import { Box, Card, CardContent, Typography, Chip, Grid } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BoltIcon from "@mui/icons-material/Bolt";
import TuneIcon from "@mui/icons-material/Tune";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { ExecutionRecord } from "@/app/services/MetricsStore";

const MONO = "var(--font-geist-mono)";

interface DashboardKPIsProps {
  totalExecutions: number;
  fastestAlgorithm: string | null;
  mostEfficientAlgorithm: string | null;
  lastExecution: ExecutionRecord | null;
  avgTimeByAlgorithm: Record<string, number>;
  avgComparisonsByAlgorithm: Record<string, number>;
}

function relativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "agora mesmo";
  if (mins === 1) return "há 1 minuto";
  if (mins < 60) return `há ${mins} minutos`;
  const hrs = Math.floor(mins / 60);
  return hrs === 1 ? "há 1 hora" : `há ${hrs} horas`;
}

export function DashboardKPIs({
  totalExecutions,
  fastestAlgorithm,
  mostEfficientAlgorithm,
  lastExecution,
  avgTimeByAlgorithm,
  avgComparisonsByAlgorithm,
}: DashboardKPIsProps) {
  const kpis = [
    {
      label: "Total de Execuções",
      value: totalExecutions.toLocaleString(),
      sub: "todas as execuções registradas",
      icon: <PlayArrowIcon color="primary" />,
      color: "primary.light",
    },
    {
      label: "Algoritmo Mais Rápido",
      value: fastestAlgorithm ?? "—",
      sub: fastestAlgorithm ? `${avgTimeByAlgorithm[fastestAlgorithm]?.toFixed(3) ?? "?"} ms em média` : "execute uma busca para ver",
      icon: <BoltIcon sx={{ color: "#fbbf24" }} />,
      color: "#fbbf24",
      chip: fastestAlgorithm ? { label: "Mais rápido", color: "success" as const } : undefined,
    },
    {
      label: "Algoritmo Mais Eficiente",
      value: mostEfficientAlgorithm ?? "—",
      sub: mostEfficientAlgorithm ? `${Math.round(avgComparisonsByAlgorithm[mostEfficientAlgorithm] ?? 0).toLocaleString()} comp. em média` : "execute uma busca para ver",
      icon: <TuneIcon color="secondary" />,
      color: "secondary.light",
      chip: mostEfficientAlgorithm ? { label: "Mais eficiente", color: "info" as const } : undefined,
    },
    {
      label: "Última Busca",
      value: lastExecution ? relativeTime(lastExecution.timestamp) : "—",
      sub: lastExecution ? `${lastExecution.algorithm} — ${lastExecution.textLength} chars` : "nenhuma execução ainda",
      icon: <AccessTimeIcon sx={{ color: "#a78bfa" }} />,
      color: "#a78bfa",
    },
  ];

  return (
    <Grid container spacing={2}>
      {kpis.map((kpi) => (
        <Grid key={kpi.label} size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                {kpi.icon}
                <Typography variant="caption" sx={{ color: "text.secondary", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {kpi.label}
                </Typography>
              </Box>
              <Typography variant="h5" sx={{ fontFamily: MONO, color: kpi.color, fontWeight: 700, mb: 0.5, wordBreak: "break-word" }}>
                {kpi.value}
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", flexWrap: "wrap" }}>
                {kpi.chip && <Chip label={kpi.chip.label} size="small" color={kpi.chip.color} />}
                <Typography variant="caption" sx={{ color: "text.secondary" }}>{kpi.sub}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
