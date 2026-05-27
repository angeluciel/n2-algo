"use client";

import { useState } from "react";
import {
  Box, Card, CardContent, Typography, Chip, Accordion, AccordionSummary,
  AccordionDetails, IconButton, Tooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import type { OtelSpan } from "@/app/lib/otel/tracer";

const MONO = "var(--font-geist-mono)";

interface TracePanelProps {
  spans: OtelSpan[];
}

function SpanBar({ span, maxDuration }: { span: OtelSpan; maxDuration: number }) {
  const dur = span.durationMs ?? 0;
  const pct = maxDuration > 0 ? (dur / maxDuration) * 100 : 0;
  const color = span.status === "error" ? "#ef4444" : span.parentSpanId ? "#06b6d4" : "#7c3aed";

  return (
    <Box sx={{ mb: 0.5 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.25 }}>
        <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.6rem" }}>{span.name}</Typography>
        <Typography variant="caption" sx={{ fontFamily: MONO, fontSize: "0.6rem", color }}>{dur.toFixed(2)}ms</Typography>
      </Box>
      <Box sx={{ height: 8, bgcolor: "rgba(255,255,255,0.06)", borderRadius: 1 }}>
        <Box sx={{ height: "100%", width: `${pct}%`, minWidth: 2, bgcolor: color, borderRadius: 1, opacity: span.parentSpanId ? 0.7 : 1 }} />
      </Box>
    </Box>
  );
}

export function TracePanel({ spans }: TracePanelProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (v: string) => {
    navigator.clipboard.writeText(v).catch(() => {});
    setCopied(v);
    setTimeout(() => setCopied(null), 1500);
  };

  if (spans.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 3 }}>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>Nenhum trace registrado ainda.</Typography>
        <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mt: 0.5 }}>
          Em produção, estes traces seriam enviados ao Jaeger/Tempo via OTLP.
        </Typography>
      </Box>
    );
  }

  const rootSpans = spans.filter((s) => !s.parentSpanId);
  const maxDuration = Math.max(...spans.map((s) => s.durationMs ?? 0), 1);

  return (
    <Box>
      <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 1.5 }}>
        Últimos {spans.length} spans — em produção enviados ao Jaeger/Tempo via OTLP
      </Typography>
      {rootSpans.map((root) => {
        const children = spans.filter((s) => s.parentSpanId === root.spanId);
        return (
          <Accordion key={root.spanId} disableGutters sx={{ mb: 1, bgcolor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", "&:before": { display: "none" } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1, mr: 1, flexWrap: "wrap" }}>
                <Chip label={root.name} size="small" color="primary" variant="outlined" sx={{ fontFamily: MONO }} />
                <Typography variant="caption" sx={{ fontFamily: MONO, color: "secondary.light" }}>
                  {root.durationMs?.toFixed(2)}ms
                </Typography>
                <Chip label={root.status} size="small" color={root.status === "ok" ? "success" : root.status === "error" ? "error" : "default"} />
                <Box sx={{ flex: 1 }} />
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Typography variant="caption" sx={{ fontFamily: MONO, fontSize: "0.62rem", color: "text.secondary" }}>
                    {root.traceId.slice(0, 8)}
                  </Typography>
                  <Tooltip title={copied === root.traceId ? "Copiado!" : "Copiar trace ID"}>
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); copy(root.traceId); }} sx={{ p: 0 }}>
                      <ContentCopyIcon sx={{ fontSize: 12 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 1.5 }}>
                <SpanBar span={root} maxDuration={maxDuration} />
                {children.map((child) => (
                  <Box key={child.spanId} sx={{ pl: 2 }}>
                    <SpanBar span={child} maxDuration={maxDuration} />
                  </Box>
                ))}
              </Box>
              <Card variant="outlined" sx={{ p: 1 }}>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mb: 0.5 }}>Atributos</Typography>
                {Object.entries(root.attributes).map(([k, v]) => (
                  <Box key={k} sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.62rem" }}>{k}</Typography>
                    <Typography variant="caption" sx={{ fontFamily: MONO, fontSize: "0.62rem", color: "primary.light" }}>{String(v)}</Typography>
                  </Box>
                ))}
              </Card>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Box>
  );
}
