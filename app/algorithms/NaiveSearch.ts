import type { SearchStrategy, SearchResult, SearchStep, CellHighlight } from "./types";

export class NaiveSearch implements SearchStrategy {
  name = "Busca Ingênua (Naive)";
  shortName = "Naive";
  timeComplexity = "O(n × m)";
  spaceComplexity = "O(1)";
  description =
    "Algoritmo de força bruta. Para cada posição do texto, compara o padrão inteiro caractere por caractere. Simples mas ineficiente para textos e padrões grandes.";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { matches, comparisons, executionTime: 0 };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;

    for (let i = 0; i <= n - m; i++) {
      let j = 0;
      // Compare pattern against text starting at position i
      while (j < m) {
        comparisons++;
        if (text[i + j] !== pattern[j]) break;
        j++;
      }
      if (j === m) matches.push(i);
    }

    return {
      matches,
      comparisons,
      executionTime: performance.now() - start,
    };
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];

    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;

    for (let i = 0; i <= n - m; i++) {
      // Mark the current window
      const windowCells: CellHighlight[] = [];
      for (let k = i; k < i + m; k++) {
        windowCells.push({ index: k, state: "window" });
      }

      steps.push({
        textIndex: i,
        patternIndex: 0,
        comparison: "",
        isMatch: false,
        windowStart: i,
        highlightedCells: [...windowCells],
        explanation: `Iniciando comparacao na posicao ${i}: alinhando padrao com texto[${i}..${i + m - 1}]`,
      });

      let j = 0;
      let mismatchFound = false;

      while (j < m) {
        const highlights: CellHighlight[] = [];

        // Window cells
        for (let k = i; k < i + m; k++) {
          if (k < i + j) {
            // Already matched chars in this window
            highlights.push({ index: k, state: "match" });
          } else if (k === i + j) {
            // Current comparison
            highlights.push({ index: k, state: "current" });
          } else {
            highlights.push({ index: k, state: "window" });
          }
        }

        const charText = text[i + j];
        const charPattern = pattern[j];
        const isCharMatch = charText === charPattern;

        if (!isCharMatch) {
          // Mark mismatch in red
          highlights[j] = { index: i + j, state: "mismatch" };
          mismatchFound = true;
        }

        steps.push({
          textIndex: i + j,
          patternIndex: j,
          comparison: `texto[${i + j}]='${charText}' vs padrao[${j}]='${charPattern}'`,
          isMatch: isCharMatch,
          windowStart: i,
          highlightedCells: highlights,
          explanation: isCharMatch
            ? `Caractere '${charText}' COINCIDE com '${charPattern}' na posicao ${j} do padrao. Avancando...`
            : `Caractere '${charText}' NAO COINCIDE com '${charPattern}'. Reiniciando da proxima posicao.`,
        });

        if (!isCharMatch) break;
        j++;
      }

      if (!mismatchFound && j === m) {
        // Full match: mark all as found
        const foundHighlights: CellHighlight[] = [];
        for (let k = i; k < i + m; k++) {
          foundHighlights.push({ index: k, state: "found" });
        }
        steps.push({
          textIndex: i + m - 1,
          patternIndex: m - 1,
          comparison: "Padrao encontrado!",
          isMatch: true,
          windowStart: i,
          highlightedCells: foundHighlights,
          explanation: `PADRAO ENCONTRADO na posicao ${i}! Todas as ${m} comparacoes coincidiram.`,
        });
      }
    }

    return steps;
  }
}
