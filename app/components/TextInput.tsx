"use client";

import { useRef } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Stack,
  Tooltip,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ClearIcon from "@mui/icons-material/Clear";

interface TextInputProps {
  text: string;
  pattern: string;
  onTextChange: (text: string) => void;
  onPatternChange: (pattern: string) => void;
}

export function TextInput({ text, pattern, onTextChange, onPatternChange }: TextInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    Promise.all(files.map((f) => f.text())).then((contents) => {
      onTextChange(contents.join("\n\n---\n\n"));
    });

    // Reset input so same file can be re-uploaded
    e.target.value = "";
  };

  return (
    <Stack spacing={2}>
      {/* File upload */}
      <Box>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt"
          multiple
          style={{ display: "none" }}
          onChange={handleFileUpload}
          aria-label="Fazer upload de arquivo de texto"
        />
        <Tooltip title="Carregar um ou mais arquivos .txt (conteudo sera concatenado)">
          <Button
            variant="outlined"
            startIcon={<UploadFileIcon />}
            onClick={() => fileInputRef.current?.click()}
            size="small"
            fullWidth
          >
            Carregar arquivo .txt
          </Button>
        </Tooltip>
      </Box>

      {/* Text area */}
      <Box>
        <TextField
          label="Texto de entrada"
          multiline
          rows={6}
          fullWidth
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Cole ou digite o texto aqui..."
          slotProps={{ input: { style: { fontFamily: "var(--font-geist-mono)", fontSize: "0.8rem" } } }}
          aria-label="Texto de entrada para busca"
        />
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {text.length} caracteres
          </Typography>
          {text && (
            <Button
              size="small"
              color="error"
              startIcon={<ClearIcon />}
              onClick={() => onTextChange("")}
              sx={{ minWidth: 0, py: 0, fontSize: "0.7rem" }}
            >
              Limpar
            </Button>
          )}
        </Box>
      </Box>

      {/* Pattern field */}
      <Box>
        <TextField
          label="Padrao (pattern)"
          fullWidth
          value={pattern}
          onChange={(e) => onPatternChange(e.target.value)}
          placeholder="Digite o padrao a buscar..."
          size="small"
          slotProps={{ input: { style: { fontFamily: "var(--font-geist-mono)" } } }}
          aria-label="Padrao de busca"
          helperText={`Tamanho: ${pattern.length} caracteres`}
        />
      </Box>
    </Stack>
  );
}
