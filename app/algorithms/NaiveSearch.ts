import type { SearchStrategy, SearchResult, SearchStep, CellState } from "./types";

export class NaiveSearch implements SearchStrategy {
  readonly name = "Busca Ingênua (Naive)";
  readonly shortName = "Naive";
  readonly timeComplexityBest = "O(n)";
  readonly timeComplexityAvg = "O(n × m)";
  readonly timeComplexityWorst = "O(n × m)";
  readonly timeComplexity = "O(n × m)";
  readonly spaceComplexity = "O(1)";
  readonly description =
    "Força bruta: testa o padrão em cada posição do texto. Simples, mas realiza O(n × m) comparações no pior caso.";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { algorithm: this.name, matches, comparisons, executionTimeMs: 0, textLength: text.length, patternLength: pattern.length };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;

    for (let i = 0; i <= n - m; i++) {
      let j = 0;
      while (j < m) {
        comparisons++;
        if (text[i + j] !== pattern[j]) break;
        j++;
      }
      if (j === m) matches.push(i);
    }

    return {
      algorithm: this.name,
      matches,
      comparisons,
      executionTimeMs: performance.now() - start,
      textLength: n,
      patternLength: m,
    };
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];
    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    let stepNumber = 0;
    let totalComparisons = 0;

    for (let i = 0; i <= n - m; i++) {
      // Window alignment step
      const windowMap: Record<number, CellState> = {};
      for (let k = i; k < i + m; k++) windowMap[k] = "window";

      steps.push({
        stepNumber: ++stepNumber,
        textIndex: i,
        patternIndex: 0,
        windowStart: i,
        isMatch: false,
        isFullMatch: false,
        highlightMap: { ...windowMap },
        explanation: `Alinhando padrão na posição ${i}: comparando texto[${i}..${i + m - 1}]`,
        comparisonsAtStep: totalComparisons,
      });

      let j = 0;
      let mismatchFound = false;

      while (j < m) {
        const map: Record<number, CellState> = {};
        for (let k = i; k < i + m; k++) {
          if (k < i + j) map[k] = "match";
          else if (k === i + j) map[k] = "active";
          else map[k] = "window";
        }

        const charText = text[i + j];
        const charPattern = pattern[j];
        const isCharMatch = charText === charPattern;
        totalComparisons++;

        if (!isCharMatch) {
          map[i + j] = "mismatch";
          mismatchFound = true;
        }

        steps.push({
          stepNumber: ++stepNumber,
          textIndex: i + j,
          patternIndex: j,
          windowStart: i,
          isMatch: isCharMatch,
          isFullMatch: false,
          highlightMap: map,
          explanation: isCharMatch
            ? `'${charText}' COINCIDE com '${charPattern}' na posição ${j}. Avançando...`
            : `'${charText}' NÃO COINCIDE com '${charPattern}'. Reiniciando da posição ${i + 1}.`,
          comparisonsAtStep: totalComparisons,
        });

        if (!isCharMatch) break;
        j++;
      }

      if (!mismatchFound && j === m) {
        const foundMap: Record<number, CellState> = {};
        for (let k = i; k < i + m; k++) foundMap[k] = "found";

        steps.push({
          stepNumber: ++stepNumber,
          textIndex: i + m - 1,
          patternIndex: m - 1,
          windowStart: i,
          isMatch: true,
          isFullMatch: true,
          highlightMap: foundMap,
          explanation: `PADRÃO ENCONTRADO na posição ${i}! Todas as ${m} comparações coincidiram.`,
          comparisonsAtStep: totalComparisons,
        });
      }
    }

    return steps;
  }
}
