"use client";

import {
  AppBar, Toolbar, Typography, Box, Container, Paper, Tabs, Tab, Chip,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import BarChartIcon from "@mui/icons-material/BarChart";
import ListAltIcon from "@mui/icons-material/ListAlt";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import ArticleIcon from "@mui/icons-material/Article";
import SpeedIcon from "@mui/icons-material/Speed";
import Link from "next/link";
import { useState } from "react";

import { DashboardKPIs } from "@/app/components/dashboard/DashboardKPIs";
import { ExecutionChart } from "@/app/components/dashboard/ExecutionChart";
import { HistoryTable } from "@/app/components/dashboard/HistoryTable";
import { TracePanel } from "@/app/components/dashboard/TracePanel";
import { LogViewer } from "@/app/components/dashboard/LogViewer";
import { BenchmarkRunner } from "@/app/components/dashboard/BenchmarkRunner";
import { useMetrics } from "@/app/hooks/useMetrics";
import { useTelemetry } from "@/app/hooks/useTelemetry";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState(0);
  const {
    records, totalExecutions, fastestAlgorithm, mostEfficientAlgorithm, lastExecution,
    avgTimeByAlgorithm, avgComparisonsByAlgorithm, clearHistory, exportCSV, exportJSON,
  } = useMetrics();
  const { spans, logs, clearLogs } = useTelemetry();

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: "rgba(10,10,15,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <Toolbar sx={{ gap: 1.5 }}>
          <DashboardIcon color="primary" />
          <Typography variant="h6" sx={{ flexGrow: 1, letterSpacing: "-0.02em", fontWeight: 800 }}>
            Dashboard de Monitoramento
          </Typography>
          <Chip label={`${totalExecutions} execuções`} size="small" color="secondary" variant="outlined" />
          <Link href="/" style={{ textDecoration: "none" }}>
            <Chip label="← Explorer" size="small" color="primary" variant="outlined" sx={{ cursor: "pointer" }} />
          </Link>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
        <Box sx={{ mb: 3 }}>
          <DashboardKPIs
            totalExecutions={totalExecutions}
            fastestAlgorithm={fastestAlgorithm}
            mostEfficientAlgorithm={mostEfficientAlgorithm}
            lastExecution={lastExecution}
            avgTimeByAlgorithm={avgTimeByAlgorithm}
            avgComparisonsByAlgorithm={avgComparisonsByAlgorithm}
          />
        </Box>

        <Paper variant="outlined" sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{ px: 2, borderBottom: "1px solid rgba(255,255,255,0.07)", "& .MuiTab-root": { minHeight: 48 } }}
          >
            <Tab icon={<BarChartIcon />} label="Gráficos" iconPosition="start" />
            <Tab icon={<ListAltIcon />} label="Histórico" iconPosition="start" />
            <Tab icon={<AccountTreeIcon />} label="Traces" iconPosition="start" />
            <Tab icon={<ArticleIcon />} label="Logs" iconPosition="start" />
            <Tab icon={<SpeedIcon />} label="Benchmark" iconPosition="start" />
          </Tabs>

          <Box sx={{ p: 2.5 }}>
            {activeTab === 0 && <ExecutionChart records={records} />}

            {activeTab === 1 && (
              <HistoryTable
                records={records}
                onClear={clearHistory}
                onExportCSV={exportCSV}
                onExportJSON={exportJSON}
              />
            )}

            {activeTab === 2 && <TracePanel spans={spans} />}

            {activeTab === 3 && <LogViewer logs={logs} onClear={clearLogs} />}

            {activeTab === 4 && <BenchmarkRunner />}
          </Box>
        </Paper>
      </Container>

      <Box component="footer" sx={{ py: 2, textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          String Search Explorer — Dashboard • OpenTelemetry (browser-native) • localStorage persistence
        </Typography>
      </Box>
    </Box>
  );
}
