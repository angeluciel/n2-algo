"use client";

import { useRef, useEffect } from "react";
import { Box, Typography, Button } from "@mui/material";
import type { LogEntry, LogLevel } from "@/app/services/LogService";

const LEVEL_COLORS: Record<LogLevel, string> = {
  DEBUG: "#6b7280",
  INFO:  "#06b6d4",
  WARN:  "#f59e0b",
  ERROR: "#ef4444",
};

function formatEntry(entry: LogEntry): string {
  const ts = entry.timestamp.toISOString().replace("T", " ").replace("Z", "");
  const fields = Object.entries(entry.fields).map(([k, v]) => `${k}=${v}`).join(" ");
  return `[${ts}] ${entry.level.padEnd(5)} ${entry.event.padEnd(20)} ${fields}`;
}

interface LogViewerProps {
  logs: LogEntry[];
  onClear: () => void;
}

export function LogViewer({ logs, onClear }: LogViewerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs.length]);

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1, alignItems: "center" }}>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {logs.length} entradas (máx. 100)
        </Typography>
        <Button size="small" variant="outlined" color="error" onClick={onClear} sx={{ py: 0 }}>Limpar</Button>
      </Box>
      <Box
        sx={{
          height: 220,
          overflowY: "auto",
          bgcolor: "#0a0a0f",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 1,
          p: 1.5,
          "&::-webkit-scrollbar": { width: 6 },
          "&::-webkit-scrollbar-thumb": { bgcolor: "primary.dark", borderRadius: 3 },
        }}
      >
        {logs.length === 0 ? (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>Aguardando logs…</Typography>
        ) : (
          logs.map((entry) => (
            <Box key={entry.id} sx={{ display: "flex", alignItems: "flex-start", gap: 0.75, mb: 0.25 }}>
              <Typography
                component="pre"
                variant="caption"
                sx={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.62rem", whiteSpace: "pre-wrap", wordBreak: "break-all", color: LEVEL_COLORS[entry.level], m: 0 }}
              >
                {formatEntry(entry)}
              </Typography>
            </Box>
          ))
        )}
        <div ref={bottomRef} />
      </Box>
    </Box>
  );
}
