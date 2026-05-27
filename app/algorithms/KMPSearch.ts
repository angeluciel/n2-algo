import type { SearchStrategy, SearchResult, SearchStep, CellHighlight } from "./types";

// Build Longest Proper Prefix which is also Suffix (LPS) table
function buildLPS(pattern: string): number[] {
  const m = pattern.length;
  const lps = new Array<number>(m).fill(0);
  let len = 0; // length of previous longest prefix suffix
  let i = 1;

  while (i < m) {
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len;
      i++;
    } else if (len !== 0) {
      // Don't increment i; use lps[len-1] to skip characters
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i++;
    }
  }
  return lps;
}

export class KMPSearch implements SearchStrategy {
  name = "Knuth-Morris-Pratt (KMP)";
  shortName = "KMP";
  timeComplexity = "O(n + m)";
  spaceComplexity = "O(m)";
  description =
    "Pre-processa o padrao para construir a tabela LPS (Longest Proper Prefix-Suffix). Quando ocorre um mismatch, usa a tabela para pular posicoes no padrao sem retroceder no texto, garantindo O(n+m).";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { matches, comparisons, executionTime: 0 };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;
    const lps = buildLPS(pattern);

    let i = 0; // index for text
    let j = 0; // index for pattern

    while (i < n) {
      comparisons++;
      if (text[i] === pattern[j]) {
        i++;
        j++;
      }

      if (j === m) {
        matches.push(i - j);
        // Use lps to find next starting position in pattern
        j = lps[j - 1];
      } else if (i < n && text[i] !== pattern[j]) {
        if (j !== 0) {
          // Skip using lps table (don't increment i)
          j = lps[j - 1];
        } else {
          i++;
        }
      }
    }

    return {
      matches,
      comparisons,
      executionTime: performance.now() - start,
      auxiliaryData: { lps },
    };
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];

    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    const lps = buildLPS(pattern);

    // Show LPS table construction step
    steps.push({
      textIndex: 0,
      patternIndex: 0,
      comparison: "Construindo tabela LPS",
      isMatch: false,
      windowStart: 0,
      highlightedCells: [],
      explanation: `Pre-processamento: tabela LPS do padrao "${pattern}" = [${lps.join(", ")}]. LPS[i] indica o maior prefixo proprio que tambem e sufixo de pattern[0..i].`,
      auxiliaryDataSnapshot: { lps: [...lps], currentLpsIndex: -1 },
    });

    let i = 0;
    let j = 0;

    while (i < n) {
      const windowStart = i - j;
      const highlights: CellHighlight[] = [];

      // Mark current window
      for (let k = windowStart; k < windowStart + m && k < n; k++) {
        if (k < i) highlights.push({ index: k, state: "match" });
        else if (k === i) highlights.push({ index: k, state: "current" });
        else highlights.push({ index: k, state: "window" });
      }

      const charText = text[i];
      const charPattern = pattern[j];
      const isCharMatch = charText === charPattern;

      if (!isCharMatch && highlights.find((h) => h.index === i)) {
        const idx = highlights.findIndex((h) => h.index === i);
        if (idx !== -1) highlights[idx] = { index: i, state: "mismatch" };
      }

      let explanation: string;
      if (isCharMatch) {
        explanation = `texto[${i}]='${charText}' COINCIDE com padrao[${j}]='${charPattern}'. Avancando ambos os ponteiros.`;
      } else if (j !== 0) {
        explanation = `texto[${i}]='${charText}' NAO COINCIDE com padrao[${j}]='${charPattern}'. Usando LPS[${j - 1}]=${lps[j - 1]}: padrao salta para posicao ${lps[j - 1]} (sem retroceder no texto).`;
      } else {
        explanation = `texto[${i}]='${charText}' NAO COINCIDE com padrao[0]='${charPattern}'. Avancando no texto.`;
      }

      steps.push({
        textIndex: i,
        patternIndex: j,
        comparison: `texto[${i}]='${charText}' vs padrao[${j}]='${charPattern}'`,
        isMatch: isCharMatch,
        windowStart,
        highlightedCells: highlights,
        explanation,
        auxiliaryDataSnapshot: { lps: [...lps], currentLpsIndex: j },
      });

      if (isCharMatch) {
        i++;
        j++;
      }

      if (j === m) {
        const matchStart = i - j;
        const foundCells: CellHighlight[] = [];
        for (let k = matchStart; k < matchStart + m; k++) foundCells.push({ index: k, state: "found" });

        steps.push({
          textIndex: i - 1,
          patternIndex: m - 1,
          comparison: "Padrao encontrado!",
          isMatch: true,
          windowStart: matchStart,
          highlightedCells: foundCells,
          explanation: `PADRAO ENCONTRADO na posicao ${matchStart}! Usando LPS[${m - 1}]=${lps[m - 1]}: padrao volta para posicao ${lps[m - 1]}.`,
          auxiliaryDataSnapshot: { lps: [...lps], currentLpsIndex: m - 1 },
        });

        j = lps[j - 1];
      } else if (i < n && text[i] !== pattern[j]) {
        if (j !== 0) {
          j = lps[j - 1];
        } else {
          i++;
        }
      }
    }

    return steps;
  }
}
