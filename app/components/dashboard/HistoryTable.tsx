"use client";

import { useState, useCallback } from "react";
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, Typography, Button, FormControl, Select, MenuItem, InputLabel, Tooltip, IconButton,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import type { ExecutionRecord } from "@/app/services/MetricsStore";

const MONO = "var(--font-geist-mono)";
type SortKey = keyof Pick<ExecutionRecord, "timestamp" | "algorithm" | "textLength" | "executionTimeMs" | "comparisons" | "matchesCount">;

interface HistoryTableProps {
  records: ExecutionRecord[];
  onClear: () => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
}

export function HistoryTable({ records, onClear, onExportCSV, onExportJSON }: HistoryTableProps) {
  const [filterAlg, setFilterAlg] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("timestamp");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [copied, setCopied] = useState<string | null>(null);

  const algorithms = [...new Set(records.map((r) => r.algorithm))];

  const filtered = records
    .filter((r) => filterAlg === "all" || r.algorithm === filterAlg)
    .sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });

  const toggleSort = useCallback((key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }, [sortKey]);

  const copyTrace = (traceId: string) => {
    navigator.clipboard.writeText(traceId).catch(() => {});
    setCopied(traceId);
    setTimeout(() => setCopied(null), 1500);
  };

  const SortableHeader = ({ label, k }: { label: string; k: SortKey }) => (
    <TableCell
      sx={{ fontWeight: 700, cursor: "pointer", userSelect: "none", "&:hover": { color: "primary.light" }, color: sortKey === k ? "primary.light" : "inherit" }}
      onClick={() => toggleSort(k)}
    >
      {label} {sortKey === k ? (sortDir === "asc" ? "↑" : "↓") : ""}
    </TableCell>
  );

  if (records.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>Nenhuma execução registrada ainda.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 1.5, mb: 2, flexWrap: "wrap", alignItems: "center" }}>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Filtrar por algoritmo</InputLabel>
          <Select value={filterAlg} label="Filtrar por algoritmo" onChange={(e) => setFilterAlg(e.target.value)}>
            <MenuItem value="all">Todos</MenuItem>
            {algorithms.map((alg) => <MenuItem key={alg} value={alg}>{alg}</MenuItem>)}
          </Select>
        </FormControl>
        <Box sx={{ flex: 1 }} />
        <Button size="small" startIcon={<DownloadIcon />} onClick={onExportCSV} variant="outlined">CSV</Button>
        <Button size="small" startIcon={<DownloadIcon />} onClick={onExportJSON} variant="outlined">JSON</Button>
        <Button size="small" startIcon={<DeleteSweepIcon />} onClick={onClear} color="error" variant="outlined">Limpar</Button>
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow sx={{ bgcolor: "rgba(124,58,237,0.12)" }}>
              <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
              <SortableHeader label="Timestamp" k="timestamp" />
              <SortableHeader label="Algoritmo" k="algorithm" />
              <SortableHeader label="Texto" k="textLength" />
              <SortableHeader label="Tempo (ms)" k="executionTimeMs" />
              <SortableHeader label="Comparações" k="comparisons" />
              <SortableHeader label="Matches" k="matchesCount" />
              <TableCell sx={{ fontWeight: 700 }}>Trace ID</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((r, i) => (
              <TableRow key={r.id} sx={{ "&:last-child td": { border: 0 } }}>
                <TableCell><Typography variant="caption" sx={{ color: "text.secondary" }}>{i + 1}</Typography></TableCell>
                <TableCell><Typography variant="caption" sx={{ fontFamily: MONO, fontSize: "0.62rem" }}>{r.timestamp.toLocaleTimeString()}</Typography></TableCell>
                <TableCell><Chip label={r.algorithm.split(" ")[0]} size="small" color="primary" variant="outlined" /></TableCell>
                <TableCell><Typography variant="caption" sx={{ fontFamily: MONO }}>{r.textLength.toLocaleString()}</Typography></TableCell>
                <TableCell><Typography variant="caption" sx={{ fontFamily: MONO, color: "secondary.light" }}>{r.executionTimeMs.toFixed(3)}</Typography></TableCell>
                <TableCell><Typography variant="caption" sx={{ fontFamily: MONO }}>{r.comparisons.toLocaleString()}</Typography></TableCell>
                <TableCell><Chip label={r.matchesCount} size="small" color={r.matchesCount > 0 ? "success" : "default"} /></TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Typography variant="caption" sx={{ fontFamily: MONO, fontSize: "0.6rem", color: "text.secondary" }}>
                      {r.traceId.slice(0, 8)}
                    </Typography>
                    <Tooltip title={copied === r.traceId ? "Copiado!" : "Copiar trace ID"}>
                      <IconButton size="small" onClick={() => copyTrace(r.traceId)} sx={{ p: 0 }}>
                        <ContentCopyIcon sx={{ fontSize: 12 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" sx={{ color: "text.secondary", mt: 0.5, display: "block" }}>
        {filtered.length} de {records.length} registros exibidos
      </Typography>
    </Box>
  );
}
