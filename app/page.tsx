"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AppBar, Toolbar, Typography, Box, Container, Grid, Paper, Button, Divider, Alert,
  Tabs, Tab, Accordion, AccordionSummary, AccordionDetails, Chip, Stack, LinearProgress,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SlowMotionVideoIcon from "@mui/icons-material/SlowMotionVideo";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CodeIcon from "@mui/icons-material/Code";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Link from "next/link";

import { TextInput } from "@/app/components/TextInput";
import { AlgorithmSelector } from "@/app/components/AlgorithmSelector";
import { PatternVisualizer } from "@/app/components/PatternVisualizer";
import { MetricsPanel } from "@/app/components/MetricsPanel";
import { ComparisonTable } from "@/app/components/ComparisonTable";
import { StepByStepModal } from "@/app/components/StepByStepModal";
import { useSearchRunner } from "@/app/hooks/useSearchRunner";
import { EXAMPLE_TEXT, EXAMPLE_PATTERN, ALGORITHM_MAP, ALL_ALGORITHMS, ALGORITHM_KEYS } from "@/app/algorithms";
import type { SearchStep } from "@/app/algorithms";

const ALGORITHM_DESCRIPTIONS: Record<string, string> = {
  naive:
    "Força bruta: testa o padrão em cada posição do texto. Simples de entender, mas realiza O(n × m) comparações no pior caso.",
  "rabin-karp":
    "Usa rolling hash para comparar janelas do texto com o padrão em O(1) por janela. Total O(n+m) em média, com verificação direta em caso de colisão de hash.",
  kmp:
    "Pré-processa o padrão construindo a tabela LPS. Quando há mismatch, usa LPS para saltar posições sem retroceder no texto. Garante O(n+m).",
  "boyer-moore":
    "Compara da direita para a esquerda. A heurística Bad Character permite saltos grandes no texto, sendo muito eficiente para textos naturais.",
};

export default function HomePage() {
  const { state, setText, setPattern, setSelectedAlgorithm, runSingle, runAll, buildSteps } =
    useSearchRunner();

  const [stepModalOpen, setStepModalOpen] = useState(false);
  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [stepAlgKey, setStepAlgKey] = useState("naive");

  useEffect(() => {
    setText(EXAMPLE_TEXT);
    setPattern(EXAMPLE_PATTERN);
  }, [setText, setPattern]);

  const handleRun = useCallback(async () => {
    if (state.selectedAlgorithm === "all") {
      await runAll(state.text, state.pattern);
    } else {
      await runSingle(state.text, state.pattern, state.selectedAlgorithm);
    }
    setActiveTab(1);
  }, [state.selectedAlgorithm, state.text, state.pattern, runAll, runSingle]);

  const openStepByStep = useCallback(
    (algKey: string) => {
      const computed = buildSteps(state.text, state.pattern, algKey);
      setSteps(computed);
      setStepAlgKey(algKey);
      setStepModalOpen(true);
    },
    [buildSteps, state.text, state.pattern],
  );

  const handleCompareAll = useCallback(async () => {
    await runAll(state.text, state.pattern);
    setActiveTab(1);
  }, [runAll, state.text, state.pattern]);

  const matchIndices = state.runs.length === 1 ? state.runs[0].result.matches : [];
  const currentAlgName = ALGORITHM_MAP[stepAlgKey]?.name ?? "Naive";

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: "rgba(10,10,15,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <Toolbar sx={{ gap: 1.5 }}>
          <CodeIcon color="primary" />
          <Typography variant="h6" sx={{ flexGrow: 1, letterSpacing: "-0.02em", fontWeight: 800 }}>
            String Search Explorer
          </Typography>
          <Link href="/dashboard" style={{ textDecoration: "none" }}>
            <Chip icon={<DashboardIcon />} label="Dashboard" size="small" color="secondary" variant="outlined" sx={{ cursor: "pointer" }} />
          </Link>
          <Chip label="Educacional" size="small" color="primary" variant="outlined" />
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
        <Grid container spacing={3}>
          {/* LEFT PANEL */}
          <Grid size={{ xs: 12, md: 4, lg: 3 }}>
            <Paper variant="outlined" sx={{ p: 2.5, position: { md: "sticky" }, top: { md: 76 } }}>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 700 }}>Entrada de Dados</Typography>
              <Stack spacing={2.5}>
                <TextInput text={state.text} pattern={state.pattern} onTextChange={setText} onPatternChange={setPattern} />
                <Divider />
                <AlgorithmSelector value={state.selectedAlgorithm} onChange={setSelectedAlgorithm} />
                {state.selectedAlgorithm !== "all" && (
                  <Alert severity="info" icon={<InfoOutlinedIcon fontSize="small" />} sx={{ fontSize: "0.72rem", py: 0.5, bgcolor: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.2)", "& .MuiAlert-message": { lineHeight: 1.6 } }}>
                    {ALGORITHM_DESCRIPTIONS[state.selectedAlgorithm]}
                  </Alert>
                )}
                <Divider />
                <Stack spacing={1}>
                  <Button variant="contained" startIcon={<PlayArrowIcon />} onClick={handleRun} disabled={state.isRunning || !state.text || !state.pattern} fullWidth>
                    {state.selectedAlgorithm === "all" ? "Comparar Todos" : "Executar"}
                  </Button>
                  <Button variant="outlined" startIcon={<SlowMotionVideoIcon />} onClick={() => { const k = state.selectedAlgorithm === "all" ? "naive" : state.selectedAlgorithm; openStepByStep(k); }} disabled={!state.text || !state.pattern} fullWidth color="secondary">
                    Passo a Passo
                  </Button>
                  <Button variant="outlined" startIcon={<CompareArrowsIcon />} onClick={handleCompareAll} disabled={state.isRunning || !state.text || !state.pattern} fullWidth>
                    Comparar Todos
                  </Button>
                </Stack>
                {state.isRunning && <LinearProgress />}
                {state.error && <Alert severity="error" sx={{ fontSize: "0.75rem" }}>{state.error}</Alert>}
              </Stack>
            </Paper>
          </Grid>

          {/* RIGHT PANEL */}
          <Grid size={{ xs: 12, md: 8, lg: 9 }}>
            <Stack spacing={3}>
              <Paper variant="outlined" sx={{ p: 2.5 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Visualização do Texto</Typography>
                  {matchIndices.length > 0 && (
                    <Chip label={`${matchIndices.length} ocorrência${matchIndices.length !== 1 ? "s" : ""} encontrada${matchIndices.length !== 1 ? "s" : ""}`} color="success" size="small" />
                  )}
                </Box>
                <PatternVisualizer text={state.text} pattern={state.pattern} matchIndices={matchIndices} />
              </Paper>

              <Paper variant="outlined" sx={{ p: 0 }}>
                <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} sx={{ px: 2, borderBottom: "1px solid rgba(255,255,255,0.07)", "& .MuiTab-root": { minHeight: 44 } }}>
                  <Tab label="Algoritmos" />
                  <Tab label="Resultados" disabled={state.runs.length === 0} />
                  {state.runs.length >= 2 && <Tab label="Comparação" />}
                </Tabs>

                <Box sx={{ p: 2.5 }}>
                  {activeTab === 0 && (
                    <Stack spacing={1.5}>
                      <Typography variant="body2" sx={{ mb: 0.5, color: "text.secondary" }}>
                        Clique em um algoritmo para expandir detalhes e executar diretamente.
                      </Typography>
                      {ALL_ALGORITHMS.map((alg, i) => (
                        <Accordion key={alg.shortName} disableGutters sx={{ bgcolor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", "&:before": { display: "none" }, borderRadius: "8px !important", overflow: "hidden" }}>
                          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 44, px: 2 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
                              <Chip label={alg.shortName} size="small" color="primary" variant="outlined" />
                              <Typography variant="caption" sx={{ fontFamily: "var(--font-geist-mono)", color: "secondary.light" }}>{alg.timeComplexityWorst}</Typography>
                              <Typography variant="caption" sx={{ color: "text.secondary" }}>espaço: {alg.spaceComplexity}</Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails sx={{ px: 2, pb: 2 }}>
                            <Typography variant="body2" sx={{ lineHeight: 1.7, mb: 1.5, color: "text.secondary" }}>
                              {ALGORITHM_DESCRIPTIONS[ALGORITHM_KEYS[i]]}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                              <Button size="small" variant="outlined" onClick={async () => { setSelectedAlgorithm(ALGORITHM_KEYS[i]); await runSingle(state.text, state.pattern, ALGORITHM_KEYS[i]); setActiveTab(1); }} disabled={!state.text || !state.pattern}>
                                Executar este
                              </Button>
                              <Button size="small" color="secondary" variant="outlined" onClick={() => openStepByStep(ALGORITHM_KEYS[i])} disabled={!state.text || !state.pattern}>
                                Passo a passo
                              </Button>
                            </Box>
                          </AccordionDetails>
                        </Accordion>
                      ))}
                    </Stack>
                  )}

                  {activeTab === 1 && state.runs.length > 0 && (
                    state.runs.length === 1
                      ? <MetricsPanel runs={state.runs} text={state.text} pattern={state.pattern} />
                      : <ComparisonTable runs={state.runs} text={state.text} pattern={state.pattern} />
                  )}

                  {activeTab === 2 && state.runs.length >= 2 && (
                    <ComparisonTable runs={state.runs} text={state.text} pattern={state.pattern} />
                  )}
                </Box>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <Box component="footer" sx={{ mt: 4, py: 2, textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          String Search Explorer — Naive · Rabin-Karp · KMP · Boyer-Moore
        </Typography>
      </Box>

      <StepByStepModal
        open={stepModalOpen}
        onClose={() => setStepModalOpen(false)}
        steps={steps}
        pattern={state.pattern}
        text={state.text}
        algorithmName={currentAlgName}
      />
    </Box>
  );
}
