"use client";

import {
  Box, Typography, Table, TableHead, TableBody, TableRow, TableCell, Chip, Paper,
} from "@mui/material";
import type { AuxiliaryData } from "@/app/algorithms";

const MONO = "var(--font-geist-mono)";

interface AuxiliaryDataTableProps {
  auxiliaryData: AuxiliaryData;
  pattern: string;
  currentIndex?: number;
}

export function AuxiliaryDataTable({ auxiliaryData, pattern, currentIndex = -1 }: AuxiliaryDataTableProps) {
  if (auxiliaryData.type === "lps") {
    const lps = auxiliaryData.data.lps as number[] | undefined;
    if (!lps) return null;
    return (
      <Box>
        <Typography variant="caption" sx={{ mb: 0.5, display: "block", color: "text.secondary" }}>
          {auxiliaryData.label}
        </Typography>
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ width: "auto" }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ py: 0.5, px: 1, fontSize: "0.65rem" }}>índice</TableCell>
                {pattern.split("").map((_, i) => (
                  <TableCell key={i} align="center" sx={{ py: 0.5, px: 0.5, fontSize: "0.65rem", bgcolor: i === currentIndex ? "primary.dark" : "transparent", fontFamily: MONO, minWidth: 32 }}>
                    {i}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell sx={{ py: 0.5, px: 1, fontSize: "0.65rem" }}>char</TableCell>
                {pattern.split("").map((char, i) => (
                  <TableCell key={i} align="center" sx={{ py: 0.5, px: 0.5, fontFamily: MONO, fontSize: "0.75rem", bgcolor: i === currentIndex ? "primary.dark" : "transparent", color: i === currentIndex ? "primary.light" : "text.primary" }}>
                    {char}
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell sx={{ py: 0.5, px: 1, fontSize: "0.65rem" }}>LPS</TableCell>
                {lps.map((val, i) => (
                  <TableCell key={i} align="center" sx={{ py: 0.25, px: 0.5, fontFamily: MONO, fontSize: "0.75rem", bgcolor: i === currentIndex ? "primary.dark" : "transparent", color: i === currentIndex ? "#fbbf24" : "secondary.light", fontWeight: i === currentIndex ? 700 : 400 }}>
                    {val}
                  </TableCell>
                ))}
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      </Box>
    );
  }

  if (auxiliaryData.type === "badchar") {
    const badChar = auxiliaryData.data.badChar as Record<string, number> | undefined;
    if (!badChar) return null;
    const entries = Object.entries(badChar).slice(0, 20);
    const currentChar = auxiliaryData.data.currentChar as string | undefined;
    const shift = auxiliaryData.data.shift as number | undefined;

    return (
      <Box>
        <Typography variant="caption" sx={{ mb: 0.5, display: "block", color: "text.secondary" }}>
          {auxiliaryData.label}
        </Typography>
        {currentChar && (
          <Box sx={{ mb: 1, display: "flex", gap: 1, alignItems: "center" }}>
            <Chip label={`Char: '${currentChar}'`} size="small" color="warning" sx={{ fontFamily: MONO }} />
            {shift !== undefined && shift > 0 && <Chip label={`Salto: ${shift}`} size="small" color="error" />}
          </Box>
        )}
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small" sx={{ width: "auto" }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ py: 0.5, px: 1, fontSize: "0.65rem" }}>Char</TableCell>
                <TableCell sx={{ py: 0.5, px: 1, fontSize: "0.65rem" }}>Última pos</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {entries.map(([char, pos]) => (
                <TableRow key={char} selected={char === currentChar}>
                  <TableCell sx={{ py: 0.25, px: 1, fontFamily: MONO, fontSize: "0.75rem", color: char === currentChar ? "warning.light" : "text.primary" }}>
                    &apos;{char}&apos;
                  </TableCell>
                  <TableCell sx={{ py: 0.25, px: 1, fontFamily: MONO, fontSize: "0.75rem", color: char === currentChar ? "warning.light" : "secondary.light" }}>
                    {pos}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    );
  }

  if (auxiliaryData.type === "hash") {
    const d = auxiliaryData.data;
    const patternHash = d.patternHash as number | undefined;
    const currentWindowHash = d.currentWindowHash as number | null | undefined;
    const hashMatch = d.hashMatch as boolean | undefined;
    const base = d.base as number | undefined;
    const mod = d.mod as number | undefined;

    return (
      <Box>
        <Typography variant="caption" sx={{ mb: 0.5, display: "block", color: "text.secondary" }}>
          {auxiliaryData.label}
        </Typography>
        <Paper variant="outlined" sx={{ p: 1.5 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>Hash do padrão:</Typography>
              <Typography variant="caption" sx={{ fontFamily: MONO, color: "secondary.light" }}>{patternHash ?? "—"}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>Hash da janela:</Typography>
              <Typography variant="caption" sx={{ fontFamily: MONO, color: currentWindowHash === null ? "text.secondary" : hashMatch ? "success.light" : "error.light" }}>
                {currentWindowHash === null || currentWindowHash === undefined ? "—" : currentWindowHash}
              </Typography>
            </Box>
            {hashMatch !== undefined && (
              <Chip label={hashMatch ? "Hashes coincidem" : "Hashes diferentes"} size="small" color={hashMatch ? "success" : "default"} />
            )}
            <Box sx={{ display: "flex", gap: 1 }}>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Base: <Box component="span" sx={{ color: "#a78bfa" }}>{base}</Box>
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Mod: <Box component="span" sx={{ color: "#a78bfa" }}>{mod?.toLocaleString()}</Box>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Box>
    );
  }

  return null;
}
