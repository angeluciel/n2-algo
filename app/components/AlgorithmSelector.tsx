"use client";

import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
  Chip,
} from "@mui/material";
import { ALL_ALGORITHMS } from "@/app/algorithms";

interface AlgorithmSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const ALGORITHM_KEYS = ["naive", "rabin-karp", "kmp", "boyer-moore"];

export function AlgorithmSelector({ value, onChange }: AlgorithmSelectorProps) {
  return (
    <FormControl fullWidth size="small">
      <InputLabel>Algoritmo</InputLabel>
      <Select
        value={value}
        label="Algoritmo"
        onChange={(e) => onChange(e.target.value)}
      >
        <MenuItem value="all">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Todos (Comparar)
            </Typography>
            <Chip label="4 algoritmos" size="small" color="secondary" />
          </Box>
        </MenuItem>
        {ALL_ALGORITHMS.map((alg, i) => (
          <MenuItem key={ALGORITHM_KEYS[i]} value={ALGORITHM_KEYS[i]}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {alg.shortName}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {alg.timeComplexity} &nbsp;|&nbsp; {alg.spaceComplexity}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
