"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  Typography,
  Slider,
  IconButton,
  Paper,
  Divider,
  LinearProgress,
  Chip,
  Stack,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipPreviousIcon from "@mui/icons-material/SkipPrevious";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import CloseIcon from "@mui/icons-material/Close";
import type { SearchStep } from "@/app/algorithms";
import { PatternVisualizer } from "./PatternVisualizer";
import { AuxiliaryDataTable } from "./AuxiliaryDataTable";

interface StepByStepModalProps {
  open: boolean;
  onClose: () => void;
  steps: SearchStep[];
  pattern: string;
  text: string;
  algorithmKey: string;
  algorithmName: string;
}

export function StepByStepModal({
  open,
  onClose,
  steps,
  pattern,
  text,
  algorithmKey,
  algorithmName,
}: StepByStepModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(400); // ms per step
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const step = steps[currentStep];
  const totalSteps = steps.length;
  const comparisonsUpToNow = currentStep + 1;

  const stopPlay = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const startPlay = useCallback(() => {
    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= totalSteps - 1) {
          stopPlay();
          return prev;
        }
        return prev + 1;
      });
    }, speed);
  }, [speed, totalSteps, stopPlay]);

  // Reset on open
  useEffect(() => {
    if (open) {
      setCurrentStep(0);
      stopPlay();
    }
    return () => stopPlay();
  }, [open, stopPlay]);

  // Restart interval when speed changes while playing
  useEffect(() => {
    if (isPlaying) {
      stopPlay();
      startPlay();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);

  if (!step) return null;

  return (
    <Dialog
      open={open}
      onClose={() => { stopPlay(); onClose(); }}
      maxWidth="lg"
      fullWidth
      slotProps={{ paper: { sx: { minHeight: "70vh" } } }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Passo a Passo
          </Typography>
          <Chip label={algorithmName} size="small" color="primary" />
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Passo {currentStep + 1} / {totalSteps}
          </Typography>
          <IconButton onClick={() => { stopPlay(); onClose(); }} size="small" aria-label="Fechar">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <LinearProgress
        variant="determinate"
        value={((currentStep + 1) / totalSteps) * 100}
        sx={{ mx: 3, borderRadius: 1 }}
      />

      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={2}>
          {/* Visualizer */}
          <Paper variant="outlined" sx={{ p: 1.5 }}>
            <Typography variant="caption" sx={{ mb: 1, display: "block", color: "text.secondary" }}>
              Texto (primeiros 200 chars)
            </Typography>
            <PatternVisualizer
              text={text}
              pattern={pattern}
              highlights={step.highlightedCells}
              windowStart={step.windowStart}
              showPattern
            />
          </Paper>

          {/* Explanation card */}
          <Paper
            variant="outlined"
            sx={{
              p: 1.5,
              bgcolor: step.isMatch
                ? "rgba(34,197,94,0.08)"
                : step.comparison.includes("encontrado")
                ? "rgba(34,197,94,0.12)"
                : "rgba(99,102,241,0.06)",
              borderColor: step.isMatch ? "success.dark" : "primary.dark",
            }}
          >
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start", flexWrap: "wrap" }}>
              <Chip
                label={step.comparison || "Inicio"}
                size="small"
                sx={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.72rem" }}
                color={
                  step.comparison.includes("encontrado")
                    ? "success"
                    : step.isMatch
                    ? "success"
                    : "default"
                }
              />
              <Box sx={{ display: "flex", gap: 0.75 }}>
                <Chip
                  label={`texto[${step.textIndex}]`}
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.7rem" }}
                />
                <Chip
                  label={`padrao[${step.patternIndex}]`}
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: "var(--font-geist-mono)", fontSize: "0.7rem" }}
                />
                <Chip
                  label={`${comparisonsUpToNow} passos`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
              </Box>
            </Box>
            <Typography variant="body2" sx={{ mt: 1, lineHeight: 1.6 }}>
              {step.explanation}
            </Typography>
          </Paper>

          {/* Auxiliary data (LPS / Bad Char / Hash) */}
          {step.auxiliaryDataSnapshot && (
            <Paper variant="outlined" sx={{ p: 1.5 }}>
              <AuxiliaryDataTable
                algorithmKey={algorithmKey}
                pattern={pattern}
                auxiliaryData={step.auxiliaryDataSnapshot}
                currentIndex={step.patternIndex}
              />
            </Paper>
          )}
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ flexDirection: "column", gap: 1.5, pb: 2, px: 3 }}>
        {/* Speed slider */}
        <Box sx={{ width: "100%", display: "flex", alignItems: "center", gap: 2 }}>
          <Typography variant="caption" sx={{ whiteSpace: "nowrap", color: "text.secondary" }}>
            Velocidade:
          </Typography>
          <Slider
            value={1050 - speed}
            min={50}
            max={1000}
            step={50}
            onChange={(_, v) => setSpeed(1050 - (v as number))}
            size="small"
            aria-label="Velocidade de reproducao"
            sx={{ flex: 1 }}
          />
          <Typography variant="caption" sx={{ whiteSpace: "nowrap", color: "text.secondary" }}>
            {speed}ms/passo
          </Typography>
        </Box>

        {/* Navigation controls */}
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <IconButton
            onClick={() => { stopPlay(); setCurrentStep(0); }}
            disabled={currentStep === 0}
            aria-label="Primeiro passo"
            size="small"
          >
            <FirstPageIcon />
          </IconButton>
          <IconButton
            onClick={() => { stopPlay(); setCurrentStep((p) => Math.max(0, p - 1)); }}
            disabled={currentStep === 0}
            aria-label="Passo anterior"
            size="small"
          >
            <SkipPreviousIcon />
          </IconButton>

          <Button
            variant="contained"
            startIcon={isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
            onClick={() => (isPlaying ? stopPlay() : startPlay())}
            disabled={currentStep >= totalSteps - 1 && !isPlaying}
            aria-label={isPlaying ? "Pausar" : "Reproduzir"}
          >
            {isPlaying ? "Pausar" : "Reproduzir"}
          </Button>

          <IconButton
            onClick={() => { stopPlay(); setCurrentStep((p) => Math.min(totalSteps - 1, p + 1)); }}
            disabled={currentStep >= totalSteps - 1}
            aria-label="Proximo passo"
            size="small"
          >
            <SkipNextIcon />
          </IconButton>
          <IconButton
            onClick={() => { stopPlay(); setCurrentStep(totalSteps - 1); }}
            disabled={currentStep >= totalSteps - 1}
            aria-label="Ultimo passo"
            size="small"
          >
            <LastPageIcon />
          </IconButton>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
