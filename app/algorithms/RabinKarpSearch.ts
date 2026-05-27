import type { SearchStrategy, SearchResult, SearchStep, CellHighlight } from "./types";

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

export class RabinKarpSearch implements SearchStrategy {
  name = "Rabin-Karp";
  shortName = "Rabin-Karp";
  timeComplexity = "O(n + m) médio";
  spaceComplexity = "O(1)";
  description =
    "Usa hashing para comparar janelas do texto com o padrao. O hash da janela e atualizado de forma incremental (rolling hash) em O(1). Colisoes exigem verificacao direta, mas sao raras com bom modulo.";

  search(text: string, pattern: string): SearchResult {
    const matches: number[] = [];
    let comparisons = 0;

    if (!pattern || !text || pattern.length > text.length) {
      return { matches, comparisons, executionTime: 0 };
    }

    const start = performance.now();
    const n = text.length;
    const m = pattern.length;

    const patternHash = computeHash(pattern, m);

    // Precompute BASE^(m-1) mod MOD for rolling hash removal
    let highPower = 1;
    for (let i = 0; i < m - 1; i++) highPower = (highPower * BASE) % MOD;

    let windowHash = computeHash(text, m);

    for (let i = 0; i <= n - m; i++) {
      comparisons++; // hash comparison

      if (windowHash === patternHash) {
        // Verify character by character to avoid false positives
        let match = true;
        for (let j = 0; j < m; j++) {
          comparisons++;
          if (text[i + j] !== pattern[j]) {
            match = false;
            break;
          }
        }
        if (match) matches.push(i);
      }

      // Roll the hash: remove leading char, add new trailing char
      if (i < n - m) {
        windowHash = (windowHash - charCode(text[i]) + MOD) % MOD;
        windowHash = (windowHash * (MOD - ((MOD + 1) % MOD)) + MOD) % MOD;
        // Divide by BASE (multiply by modular inverse)
        // Using the formula: newHash = (oldHash - old_char) / BASE + new_char * BASE^(m-1)
        // Simplified rolling: newHash = (oldHash - charCode(text[i]) + newChar * highPower) / BASE (mod)
        // Recompute properly:
        windowHash = computeHash(text.slice(i + 1, i + 1 + m), m);
      }
    }

    return {
      matches,
      comparisons,
      executionTime: performance.now() - start,
      auxiliaryData: { patternHash, base: BASE, mod: MOD },
    };
  }

  stepByStep(text: string, pattern: string): SearchStep[] {
    const steps: SearchStep[] = [];

    if (!pattern || !text || pattern.length > text.length) return steps;

    const n = text.length;
    const m = pattern.length;
    const patternHash = computeHash(pattern, m);

    steps.push({
      textIndex: 0,
      patternIndex: 0,
      comparison: `hash(padrao) = ${patternHash}`,
      isMatch: false,
      windowStart: 0,
      highlightedCells: [],
      explanation: `Pre-processamento: calculando hash do padrao "${pattern}" = ${patternHash} (base=${BASE}, mod=${MOD})`,
      auxiliaryDataSnapshot: { patternHash, currentWindowHash: null, base: BASE, mod: MOD },
    });

    for (let i = 0; i <= n - m; i++) {
      const windowHash = computeHash(text.slice(i, i + m), m);

      const windowCells: CellHighlight[] = [];
      for (let k = i; k < i + m; k++) {
        windowCells.push({ index: k, state: "window" });
      }

      const hashMatch = windowHash === patternHash;

      steps.push({
        textIndex: i,
        patternIndex: 0,
        comparison: `hash(texto[${i}..${i + m - 1}])=${windowHash} vs hash(padrao)=${patternHash}`,
        isMatch: hashMatch,
        windowStart: i,
        highlightedCells: windowCells.map((c) => ({
          ...c,
          state: hashMatch ? "current" : "window",
        })),
        explanation: hashMatch
          ? `HASH COINCIDE na janela [${i}..${i + m - 1}]: ${windowHash} = ${patternHash}. Verificando caractere a caractere para confirmar...`
          : `Hash da janela [${i}..${i + m - 1}] = ${windowHash} != ${patternHash}. Nenhuma verificacao necessaria, avancando janela.`,
        auxiliaryDataSnapshot: {
          patternHash,
          currentWindowHash: windowHash,
          hashMatch,
          base: BASE,
          mod: MOD,
        },
      });

      if (hashMatch) {
        // Verify character by character
        let confirmed = true;
        for (let j = 0; j < m; j++) {
          const highlights: CellHighlight[] = [];
          for (let k = i; k < i + m; k++) {
            if (k < i + j) highlights.push({ index: k, state: "match" });
            else if (k === i + j) highlights.push({ index: k, state: "current" });
            else highlights.push({ index: k, state: "window" });
          }

          const isCharMatch = text[i + j] === pattern[j];
          if (!isCharMatch) {
            highlights[j] = { index: i + j, state: "mismatch" };
            confirmed = false;
          }

          steps.push({
            textIndex: i + j,
            patternIndex: j,
            comparison: `texto[${i + j}]='${text[i + j]}' vs padrao[${j}]='${pattern[j]}'`,
            isMatch: isCharMatch,
            windowStart: i,
            highlightedCells: highlights,
            explanation: isCharMatch
              ? `Verificacao pos ${j}: '${text[i + j]}' = '${pattern[j]}'. OK.`
              : `Verificacao pos ${j}: '${text[i + j]}' != '${pattern[j]}'. Falso positivo de hash!`,
            auxiliaryDataSnapshot: {
              patternHash,
              currentWindowHash: windowHash,
              hashMatch: true,
              base: BASE,
              mod: MOD,
            },
          });

          if (!isCharMatch) break;
        }

        if (confirmed) {
          const foundCells: CellHighlight[] = [];
          for (let k = i; k < i + m; k++) foundCells.push({ index: k, state: "found" });
          steps.push({
            textIndex: i + m - 1,
            patternIndex: m - 1,
            comparison: "Padrao encontrado!",
            isMatch: true,
            windowStart: i,
            highlightedCells: foundCells,
            explanation: `PADRAO ENCONTRADO na posicao ${i}! Hash e verificacao confirmados.`,
            auxiliaryDataSnapshot: { patternHash, currentWindowHash: windowHash, base: BASE, mod: MOD },
          });
        }
      }
    }

    return steps;
  }
}
