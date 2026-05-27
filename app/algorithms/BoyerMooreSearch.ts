import type { SearchStrategy, SearchResult, SearchStep, AuxiliaryData, CellState } from "./types";

function buildBadCharTable(pattern: string): Record<string, number> {
  const table: Record<string, number> = {};
  for (let i = 0; i < pattern.length; i++) table[pattern[i]] = i;
  return table;
}

function makeBadCharAux(
  badChar: Record<string, number>,
  currentChar?: string,
  shift?: number,
): AuxiliaryData {
  return {
    type: "badchar",
    label: "Tabela Bad Character (Boyer-Moore)",
    data: { badChar: { ...badChar }, currentChar: currentChar ?? "", shift: shift ?? 0 },
  };
}

export class BoyerMooreSearch implements SearchStrategy {
  readonly name = "Boyer-Moore (Bad Character)";
  readonly shortName = "Boyer-Moore";
  readonly timeComplexityBest = "O(n/m)";
  readonly timeComplexityAvg = "O(n/m)";
  readonly timeComplexityWorst = "O(n × m)";
  readonly timeComplexity = "O(n/m) melhor, O(nm) pior";
  readonly spaceComplexity = "O(alphabet)";
  readonly description =
    "Compara da direita para a esquerda. A heurística Bad Character permite saltos grandes no texto quando encontra mismatch. Muito eficiente para textos naturais.";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { algorithm: this.name, matches, comparisons, executionTimeMs: 0, textLength: text.length, patternLength: pattern.length };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;
    const badChar = buildBadCharTable(pattern);
    let s = 0;

    while (s <= n - m) {
      let j = m - 1;
      while (j >= 0) {
        comparisons++;
        if (pattern[j] !== text[s + j]) break;
        j--;
      }
      if (j < 0) {
        matches.push(s);
        s += s + m < n ? m - (badChar[text[s + m]] ?? -1) : 1;
      } else {
        const badShift = j - (badChar[text[s + j]] ?? -1);
        s += Math.max(1, badShift);
      }
    }

    return {
      algorithm: this.name,
      matches,
      comparisons,
      executionTimeMs: performance.now() - start,
      textLength: n,
      patternLength: m,
      auxiliaryData: makeBadCharAux(badChar),
    };
  }

  preprocess(pattern: string): AuxiliaryData {
    return makeBadCharAux(buildBadCharTable(pattern));
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];
    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    const badChar = buildBadCharTable(pattern);
    let stepNumber = 0;
    let totalComparisons = 0;
    let s = 0;

    steps.push({
      stepNumber: ++stepNumber,
      textIndex: 0,
      patternIndex: 0,
      windowStart: 0,
      isMatch: false,
      isFullMatch: false,
      highlightMap: {},
      explanation: `Pré-processamento: tabela Bad Character — cada char mapeado para sua última posição no padrão. Chars ausentes têm valor -1.`,
      comparisonsAtStep: totalComparisons,
      auxiliarySnapshot: makeBadCharAux(badChar),
    });

    while (s <= n - m) {
      const windowMap: Record<number, CellState> = {};
      for (let k = s; k < s + m; k++) windowMap[k] = "window";

      steps.push({
        stepNumber: ++stepNumber,
        textIndex: s + m - 1,
        patternIndex: m - 1,
        windowStart: s,
        isMatch: false,
        isFullMatch: false,
        highlightMap: { ...windowMap },
        explanation: `Alinhando padrão na posição ${s}. Comparação começa pela DIREITA (posição ${m - 1} do padrão).`,
        comparisonsAtStep: totalComparisons,
        auxiliarySnapshot: makeBadCharAux(badChar),
      });

      let j = m - 1;
      const matchedPositions: number[] = [];

      while (j >= 0) {
        const map: Record<number, CellState> = {};
        for (let k = s; k < s + m; k++) {
          const relK = k - s;
          if (relK > j && matchedPositions.includes(relK)) map[k] = "match";
          else if (k === s + j) map[k] = "active";
          else map[k] = "window";
        }

        const charText = text[s + j];
        const charPattern = pattern[j];
        const isCharMatch = charText === charPattern;
        totalComparisons++;

        if (!isCharMatch) map[s + j] = "mismatch";

        const badCharPos = badChar[charText] ?? -1;
        const badShift = j - badCharPos;

        steps.push({
          stepNumber: ++stepNumber,
          textIndex: s + j,
          patternIndex: j,
          windowStart: s,
          isMatch: isCharMatch,
          isFullMatch: false,
          highlightMap: map,
          explanation: isCharMatch
            ? `'${charText}' COINCIDE com '${charPattern}' na posição ${j}. Continuando para a esquerda...`
            : `MISMATCH: '${charText}' ≠ '${charPattern}'. Bad char '${charText}' ocorre em padrão[${badCharPos}]. Salto = max(1, ${j}-${badCharPos}) = ${Math.max(1, badShift)}.`,
          comparisonsAtStep: totalComparisons,
          auxiliarySnapshot: makeBadCharAux(badChar, charText, Math.max(1, badShift)),
        });

        if (!isCharMatch) break;
        matchedPositions.push(j);
        j--;
      }

      if (j < 0) {
        const foundMap: Record<number, CellState> = {};
        for (let k = s; k < s + m; k++) foundMap[k] = "found";

        steps.push({
          stepNumber: ++stepNumber,
          textIndex: s,
          patternIndex: 0,
          windowStart: s,
          isMatch: true,
          isFullMatch: true,
          highlightMap: foundMap,
          explanation: `PADRÃO ENCONTRADO na posição ${s}! Todos os ${m} caracteres coincidiram (dir→esq).`,
          comparisonsAtStep: totalComparisons,
          auxiliarySnapshot: makeBadCharAux(badChar),
        });

        // Mark skipped positions after the found match
        const shift = s + m < n ? m - (badChar[text[s + m]] ?? -1) : 1;
        s += shift;
      } else {
        const badCharPos = badChar[text[s + j]] ?? -1;
        const badShift = Math.max(1, j - badCharPos);

        // Mark skipped positions
        if (badShift > 1) {
          const skipMap: Record<number, CellState> = {};
          for (let k = s; k < Math.min(s + badShift, n); k++) skipMap[k] = "skip";
          steps.push({
            stepNumber: ++stepNumber,
            textIndex: s + j,
            patternIndex: j,
            windowStart: s,
            isMatch: false,
            isFullMatch: false,
            highlightMap: skipMap,
            explanation: `Bad Character: saltando ${badShift} posições (de ${s} para ${s + badShift}).`,
            comparisonsAtStep: totalComparisons,
            auxiliarySnapshot: makeBadCharAux(badChar, text[s + j], badShift),
          });
        }

        s += badShift;
      }
    }

    return steps;
  }
}
