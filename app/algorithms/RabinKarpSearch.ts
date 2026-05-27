import type { SearchStrategy, SearchResult, SearchStep, AuxiliaryData, CellState } from "./types";

const BASE = 31;
const MOD = 1_000_000_007;

function charCode(c: string): number {
  return c.charCodeAt(0) - "a".charCodeAt(0) + 1;
}

function computeHash(s: string, len: number): number {
  let hash = 0;
  let power = 1;
  for (let i = 0; i < len; i++) {
    hash = (hash + charCode(s[i]) * power) % MOD;
    if (i < len - 1) power = (power * BASE) % MOD;
  }
  return hash;
}

function makeHashAux(patternHash: number, windowHash: number | null, hashMatch?: boolean): AuxiliaryData {
  return {
    type: "hash",
    label: "Rolling Hash (Rabin-Karp)",
    data: { patternHash, currentWindowHash: windowHash, hashMatch: hashMatch ?? false, base: BASE, mod: MOD },
  };
}

export class RabinKarpSearch implements SearchStrategy {
  readonly name = "Rabin-Karp";
  readonly shortName = "Rabin-Karp";
  readonly timeComplexityBest = "O(n + m)";
  readonly timeComplexityAvg = "O(n + m)";
  readonly timeComplexityWorst = "O(n × m)";
  readonly timeComplexity = "O(n + m) médio";
  readonly spaceComplexity = "O(1)";
  readonly description =
    "Usa rolling hash para comparar janelas do texto com o padrão em O(1) por janela. Total O(n+m) em média, com verificação direta em caso de colisão de hash.";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { algorithm: this.name, matches, comparisons, executionTimeMs: 0, textLength: text.length, patternLength: pattern.length };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;
    const patternHash = computeHash(pattern, m);
    let windowHash = computeHash(text, m);

    for (let i = 0; i <= n - m; i++) {
      comparisons++;
      if (windowHash === patternHash) {
        let ok = true;
        for (let j = 0; j < m; j++) {
          comparisons++;
          if (text[i + j] !== pattern[j]) { ok = false; break; }
        }
        if (ok) matches.push(i);
      }
      if (i < n - m) windowHash = computeHash(text.slice(i + 1, i + 1 + m), m);
    }

    return {
      algorithm: this.name,
      matches,
      comparisons,
      executionTimeMs: performance.now() - start,
      textLength: n,
      patternLength: m,
      auxiliaryData: makeHashAux(patternHash, null),
    };
  }

  preprocess(pattern: string): AuxiliaryData {
    return makeHashAux(computeHash(pattern, pattern.length), null);
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];
    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    const patternHash = computeHash(pattern, m);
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
      explanation: `Pré-processamento: hash do padrão "${pattern}" = ${patternHash} (base=${BASE}, mod=${MOD})`,
      comparisonsAtStep: totalComparisons,
      auxiliarySnapshot: makeHashAux(patternHash, null),
    });

    for (let i = 0; i <= n - m; i++) {
      const windowHash = computeHash(text.slice(i, i + m), m);
      totalComparisons++;

      const windowMap: Record<number, CellState> = {};
      for (let k = i; k < i + m; k++) windowMap[k] = "window";

      const hashMatch = windowHash === patternHash;

      steps.push({
        stepNumber: ++stepNumber,
        textIndex: i,
        patternIndex: 0,
        windowStart: i,
        isMatch: hashMatch,
        isFullMatch: false,
        highlightMap: Object.fromEntries(Object.entries(windowMap).map(([k, _]) => [k, hashMatch ? "active" : "window"])) as Record<number, CellState>,
        explanation: hashMatch
          ? `HASH COINCIDE na janela [${i}..${i + m - 1}]: ${windowHash} = ${patternHash}. Verificando char a char...`
          : `Hash da janela [${i}..${i + m - 1}] = ${windowHash} ≠ ${patternHash}. Avançando.`,
        comparisonsAtStep: totalComparisons,
        auxiliarySnapshot: makeHashAux(patternHash, windowHash, hashMatch),
      });

      if (hashMatch) {
        let confirmed = true;
        for (let j = 0; j < m; j++) {
          const map: Record<number, CellState> = {};
          for (let k = i; k < i + m; k++) {
            if (k < i + j) map[k] = "match";
            else if (k === i + j) map[k] = "active";
            else map[k] = "window";
          }
          const isCharMatch = text[i + j] === pattern[j];
          totalComparisons++;
          if (!isCharMatch) { map[i + j] = "mismatch"; confirmed = false; }

          steps.push({
            stepNumber: ++stepNumber,
            textIndex: i + j,
            patternIndex: j,
            windowStart: i,
            isMatch: isCharMatch,
            isFullMatch: false,
            highlightMap: map,
            explanation: isCharMatch
              ? `Verificação pos ${j}: '${text[i + j]}' = '${pattern[j]}'. OK.`
              : `Verificação pos ${j}: '${text[i + j]}' ≠ '${pattern[j]}'. Falso positivo de hash!`,
            comparisonsAtStep: totalComparisons,
            auxiliarySnapshot: makeHashAux(patternHash, windowHash, true),
          });

          if (!isCharMatch) break;
        }

        if (confirmed) {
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
            explanation: `PADRÃO ENCONTRADO na posição ${i}! Hash e verificação confirmados.`,
            comparisonsAtStep: totalComparisons,
            auxiliarySnapshot: makeHashAux(patternHash, windowHash, true),
          });
        }
      }
    }

    return steps;
  }
}
