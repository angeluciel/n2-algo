import type { SearchStrategy, SearchResult, SearchStep, CellHighlight } from "./types";

// Build Bad Character table: for each character, its last occurrence index in the pattern
function buildBadCharTable(pattern: string): Record<string, number> {
  const table: Record<string, number> = {};
  for (let i = 0; i < pattern.length; i++) {
    table[pattern[i]] = i;
  }
  return table;
}

export class BoyerMooreSearch implements SearchStrategy {
  name = "Boyer-Moore (Bad Character)";
  shortName = "Boyer-Moore";
  timeComplexity = "O(n/m) melhor caso, O(nm) pior";
  spaceComplexity = "O(alphabet)";
  description =
    "Compara o padrao da direita para a esquerda. Usa a heuristica Bad Character para saltar grandes porcoes do texto quando encontra um mismatch. Muito eficiente na pratica para textos naturais.";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { matches, comparisons, executionTime: 0 };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;
    const badChar = buildBadCharTable(pattern);

    let s = 0; // shift of the pattern over text

    while (s <= n - m) {
      let j = m - 1; // start from the right of pattern

      // Keep comparing while chars match (right to left)
      while (j >= 0) {
        comparisons++;
        if (pattern[j] !== text[s + j]) break;
        j--;
      }

      if (j < 0) {
        // Pattern found at position s
        matches.push(s);
        // Shift by: if s+m < n, look at bad char of next char; else 1
        s += s + m < n ? m - (badChar[text[s + m]] ?? -1) : 1;
      } else {
        // Bad character heuristic: shift to align bad character or skip past it
        const badShift = j - (badChar[text[s + j]] ?? -1);
        s += Math.max(1, badShift);
      }
    }

    return {
      matches,
      comparisons,
      executionTime: performance.now() - start,
      auxiliaryData: { badChar },
    };
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];

    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    const badChar = buildBadCharTable(pattern);

    steps.push({
      textIndex: 0,
      patternIndex: 0,
      comparison: "Construindo tabela Bad Character",
      isMatch: false,
      windowStart: 0,
      highlightedCells: [],
      explanation: `Pre-processamento: tabela Bad Character mapeando cada caractere do padrao para sua ultima ocorrencia. Caracteres ausentes do padrao tem valor -1 (pular todo o padrao).`,
      auxiliaryDataSnapshot: { badChar: { ...badChar } },
    });

    let s = 0; // shift of window over text

    while (s <= n - m) {
      // Show window alignment step
      const windowCells: CellHighlight[] = [];
      for (let k = s; k < s + m; k++) windowCells.push({ index: k, state: "window" });

      steps.push({
        textIndex: s + m - 1,
        patternIndex: m - 1,
        comparison: "",
        isMatch: false,
        windowStart: s,
        highlightedCells: [...windowCells],
        explanation: `Alinhando padrao na posicao ${s}. Comparacao comeca pela DIREITA (posicao ${m - 1} do padrao).`,
        auxiliaryDataSnapshot: { badChar: { ...badChar } },
      });

      let j = m - 1;
      const matchedPositions: number[] = [];

      while (j >= 0) {
        const highlights: CellHighlight[] = [];

        // Already matched (from right, they are to the right of j)
        for (let k = s; k < s + m; k++) {
          const relK = k - s;
          if (relK > j && matchedPositions.includes(relK)) {
            highlights.push({ index: k, state: "match" });
          } else if (k === s + j) {
            highlights.push({ index: k, state: "current" });
          } else {
            highlights.push({ index: k, state: "window" });
          }
        }

        const charText = text[s + j];
        const charPattern = pattern[j];
        const isCharMatch = charText === charPattern;

        if (!isCharMatch) {
          const idx = highlights.findIndex((h) => h.index === s + j);
          if (idx !== -1) highlights[idx] = { index: s + j, state: "mismatch" };
        }

        const badCharPos = badChar[charText] ?? -1;
        const badShift = j - badCharPos;

        steps.push({
          textIndex: s + j,
          patternIndex: j,
          comparison: `texto[${s + j}]='${charText}' vs padrao[${j}]='${charPattern}' (dir->esq)`,
          isMatch: isCharMatch,
          windowStart: s,
          highlightedCells: highlights,
          explanation: isCharMatch
            ? `'${charText}' COINCIDE com '${charPattern}' na posicao ${j}. Continuando para a esquerda...`
            : `MISMATCH: '${charText}' != '${charPattern}'. Bad char '${charText}' ocorre em padrao[${badCharPos}]. Salto = max(1, ${j} - ${badCharPos}) = ${Math.max(1, badShift)}.`,
          auxiliaryDataSnapshot: {
            badChar: { ...badChar },
            currentChar: charText,
            badCharPos,
            shift: Math.max(1, badShift),
          },
        });

        if (!isCharMatch) break;
        matchedPositions.push(j);
        j--;
      }

      if (j < 0) {
        // Full match
        const foundCells: CellHighlight[] = [];
        for (let k = s; k < s + m; k++) foundCells.push({ index: k, state: "found" });

        steps.push({
          textIndex: s,
          patternIndex: 0,
          comparison: "Padrao encontrado!",
          isMatch: true,
          windowStart: s,
          highlightedCells: foundCells,
          explanation: `PADRAO ENCONTRADO na posicao ${s}! Todos os ${m} caracteres coincidiram (direita para esquerda).`,
          auxiliaryDataSnapshot: { badChar: { ...badChar } },
        });

        s += s + m < n ? m - (badChar[text[s + m]] ?? -1) : 1;
      } else {
        const badCharPos = badChar[text[s + j]] ?? -1;
        const badShift = Math.max(1, j - badCharPos);
        s += badShift;
      }
    }

    return steps;
  }
}
