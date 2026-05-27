"use client";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Divider,
  Grid,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TimerIcon from "@mui/icons-material/Timer";
import BarChartIcon from "@mui/icons-material/BarChart";
import type { AlgorithmRun } from "@/app/hooks/useAlgorithmRunner";

const MONO = "var(--font-geist-mono)";

interface MetricsPanelProps {
  runs: AlgorithmRun[];
  text: string;
  pattern: string;
}

function BarChart({
  actual,
  theoretical,
  label,
}: {
  actual: number;
  theoretical: number;
  label: string;
}) {
  const maxVal = Math.max(actual, theoretical, 1);
  const actualPct = Math.round((actual / maxVal) * 100);
  const theoreticalPct = Math.round((theoretical / maxVal) * 100);

  return (
    <Box sx={{ mb: 1 }}>
      <Typography variant="caption" sx={{ display: "block", mb: 0.5, color: "text.secondary" }}>
        {label}
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="caption" sx={{ width: 80, color: "secondary.light" }}>
            Real:
          </Typography>
          <Box
            sx={{
              height: 14,
              width: `${actualPct}%`,
              minWidth: 4,
              bgcolor: "secondary.main",
              borderRadius: 1,
              transition: "width 0.5s",
            }}
          />
          <Typography variant="caption" sx={{ fontFamily: MONO }}>
            {actual.toLocaleString()}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="caption" sx={{ width: 80, color: "text.secondary" }}>
            Teorico max:
          </Typography>
          <Box
            sx={{
              height: 14,
              width: `${theoreticalPct}%`,
              minWidth: 4,
              bgcolor: "rgba(156,163,175,0.3)",
              borderRadius: 1,
            }}
          />
          <Typography variant="caption" sx={{ fontFamily: MONO, color: "text.secondary" }}>
            {theoretical.toLocaleString()}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export function MetricsPanel({ runs, text, pattern }: MetricsPanelProps) {
  if (runs.length === 0) return null;

  const run = runs[0];
  const n = text.length;
  const m = pattern.length;
  const theoretical = n * m;

  return (
    <Grid container spacing={2}>
      {/* Results card */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Card variant="outlined">
          <CardContent sx={{ pb: "12px !important" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
              <SearchIcon color="primary" fontSize="small" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Resultado
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ color: "primary.light", fontFamily: MONO }}>
              {run.result.matches.length}
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              ocorrencia{run.result.matches.length !== 1 ? "s" : ""} encontrada
              {run.result.matches.length !== 1 ? "s" : ""}
            </Typography>
            {run.result.matches.length > 0 && (
              <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {run.result.matches.slice(0, 15).map((idx) => (
                  <Chip
                    key={idx}
                    label={idx}
                    size="small"
                    color="success"
                    sx={{ fontFamily: MONO, fontSize: "0.65rem" }}
                  />
                ))}
                {run.result.matches.length > 15 && (
                  <Chip label={`+${run.result.matches.length - 15}`} size="small" />
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Performance card */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Card variant="outlined">
          <CardContent sx={{ pb: "12px !important" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
              <TimerIcon color="secondary" fontSize="small" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Performance
              </Typography>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Tempo:
                </Typography>
                <Typography variant="caption" sx={{ fontFamily: MONO, color: "secondary.light" }}>
                  {run.result.executionTime.toFixed(3)} ms
                </Typography>
              </Box>
              <Divider />
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Comparacoes:
                </Typography>
                <Typography variant="caption" sx={{ fontFamily: MONO, color: "secondary.light" }}>
                  {run.result.comparisons.toLocaleString()}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Texto:
                </Typography>
                <Typography variant="caption" sx={{ fontFamily: MONO }}>
                  {n.toLocaleString()} chars
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Padrao:
                </Typography>
                <Typography variant="caption" sx={{ fontFamily: MONO }}>
                  {m} chars
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Complexity card */}
      <Grid size={{ xs: 12, sm: 12, md: 4 }}>
        <Card variant="outlined">
          <CardContent sx={{ pb: "12px !important" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
              <BarChartIcon color="primary" fontSize="small" />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Complexidade
              </Typography>
            </Box>
            <Box sx={{ mb: 1 }}>
              <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                Algoritmo:
              </Typography>
              <Chip
                label={run.strategy.name}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ mt: 0.5 }}
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  Tempo:
                </Typography>
                <Tooltip title="Complexidade de tempo do algoritmo">
                  <Typography
                    variant="caption"
                    sx={{ fontFamily: MONO, color: "primary.light", fontWeight: 700 }}
                  >
                    {run.strategy.timeComplexity}
                  </Typography>
                </Tooltip>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  Espaco:
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ fontFamily: MONO, color: "secondary.light", fontWeight: 700 }}
                >
                  {run.strategy.spaceComplexity}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Bar chart */}
      <Grid size={{ xs: 12 }}>
        <Card variant="outlined">
          <CardContent sx={{ pb: "12px !important" }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
              Comparacoes: realizadas vs maximo teorico (n x m = {theoretical.toLocaleString()})
            </Typography>
            <BarChart
              actual={run.result.comparisons}
              theoretical={theoretical}
              label={run.strategy.shortName}
            />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
