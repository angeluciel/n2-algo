import type { SearchStrategy, SearchResult, SearchStep, AuxiliaryData, CellState } from "./types";

function buildLPS(pattern: string): number[] {
  const m = pattern.length;
  const lps = new Array<number>(m).fill(0);
  let len = 0;
  let i = 1;
  while (i < m) {
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len;
      i++;
    } else if (len !== 0) {
      len = lps[len - 1];
    } else {
      lps[i] = 0;
      i++;
    }
  }
  return lps;
}

function makeLpsAux(lps: number[], currentIndex: number): AuxiliaryData {
  return {
    type: "lps",
    label: "Tabela LPS (Longest Proper Prefix-Suffix)",
    data: { lps: [...lps], currentIndex },
  };
}

export class KMPSearch implements SearchStrategy {
  readonly name = "Knuth-Morris-Pratt (KMP)";
  readonly shortName = "KMP";
  readonly timeComplexityBest = "O(n)";
  readonly timeComplexityAvg = "O(n + m)";
  readonly timeComplexityWorst = "O(n + m)";
  readonly timeComplexity = "O(n + m)";
  readonly spaceComplexity = "O(m)";
  readonly description =
    "Pré-processa o padrão construindo a tabela LPS. Quando há mismatch, usa LPS para saltar posições sem retroceder no texto. Garante O(n+m).";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { algorithm: this.name, matches, comparisons, executionTimeMs: 0, textLength: text.length, patternLength: pattern.length };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;
    const lps = buildLPS(pattern);

    let i = 0;
    let j = 0;

    while (i < n) {
      comparisons++;
      if (text[i] === pattern[j]) { i++; j++; }
      if (j === m) {
        matches.push(i - j);
        j = lps[j - 1];
      } else if (i < n && text[i] !== pattern[j]) {
        if (j !== 0) j = lps[j - 1];
        else i++;
      }
    }

    return {
      algorithm: this.name,
      matches,
      comparisons,
      executionTimeMs: performance.now() - start,
      textLength: n,
      patternLength: m,
      auxiliaryData: makeLpsAux(lps, -1),
    };
  }

  preprocess(pattern: string): AuxiliaryData {
    return makeLpsAux(buildLPS(pattern), -1);
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];
    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    const lps = buildLPS(pattern);
    let stepNumber = 0;
    let totalComparisons = 0;

    steps.push({
      stepNumber: ++stepNumber,
      textIndex: 0,
      patternIndex: 0,
      windowStart: 0,
      isMatch: false,
      isFullMatch: false,
      highlightMap: {},
      explanation: `Pré-processamento: LPS de "${pattern}" = [${lps.join(", ")}]. LPS[i] = maior prefixo próprio que também é sufixo de pattern[0..i].`,
      comparisonsAtStep: totalComparisons,
      auxiliarySnapshot: makeLpsAux(lps, -1),
    });

    let i = 0;
    let j = 0;

    while (i < n) {
      const windowStart = i - j;
      const map: Record<number, CellState> = {};
      for (let k = windowStart; k < windowStart + m && k < n; k++) {
        if (k < i) map[k] = "match";
        else if (k === i) map[k] = "active";
        else map[k] = "window";
      }

      const charText = text[i];
      const charPattern = pattern[j];
      const isCharMatch = charText === charPattern;
      totalComparisons++;

      if (!isCharMatch && map[i] !== undefined) map[i] = "mismatch";

      let explanation: string;
      if (isCharMatch) {
        explanation = `texto[${i}]='${charText}' COINCIDE com padrão[${j}]='${charPattern}'. Avançando ambos.`;
      } else if (j !== 0) {
        explanation = `texto[${i}]='${charText}' NÃO COINCIDE com padrão[${j}]='${charPattern}'. LPS[${j - 1}]=${lps[j - 1]}: padrão salta para posição ${lps[j - 1]}.`;
      } else {
        explanation = `texto[${i}]='${charText}' NÃO COINCIDE com padrão[0]='${charPattern}'. Avançando no texto.`;
      }

      steps.push({
        stepNumber: ++stepNumber,
        textIndex: i,
        patternIndex: j,
        windowStart,
        isMatch: isCharMatch,
        isFullMatch: false,
        highlightMap: map,
        explanation,
        comparisonsAtStep: totalComparisons,
        auxiliarySnapshot: makeLpsAux(lps, j),
      });

      if (isCharMatch) { i++; j++; }

      if (j === m) {
        const matchStart = i - j;
        const foundMap: Record<number, CellState> = {};
        for (let k = matchStart; k < matchStart + m; k++) foundMap[k] = "found";

        steps.push({
          stepNumber: ++stepNumber,
          textIndex: i - 1,
          patternIndex: m - 1,
          windowStart: matchStart,
          isMatch: true,
          isFullMatch: true,
          highlightMap: foundMap,
          explanation: `PADRÃO ENCONTRADO na posição ${matchStart}! LPS[${m - 1}]=${lps[m - 1]}: padrão volta à posição ${lps[m - 1]}.`,
          comparisonsAtStep: totalComparisons,
          auxiliarySnapshot: makeLpsAux(lps, m - 1),
        });

        j = lps[j - 1];
      } else if (i < n && text[i] !== pattern[j]) {
        if (j !== 0) j = lps[j - 1];
        else i++;
      }
    }

    return steps;
  }
}
