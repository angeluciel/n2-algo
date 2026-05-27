// ──────────────────────────────────────────────────────────────────────────────
// Theoretical complexity calculations for comparison with measured results.
// ──────────────────────────────────────────────────────────────────────────────

export interface ComplexityBounds {
  /** Theoretical worst-case operations count. */
  worst: number;
  /** Theoretical best-case operations count. */
  best: number;
  /** Efficiency: actual / worst (0–1, lower is better). */
  efficiency: number;
  /** Human-readable label. */
  label: string;
}

const ALGORITHM_COMPLEXITY: Record<string, {
  worst: (n: number, m: number) => number;
  best: (n: number, m: number) => number;
  label: string;
}> = {
  "Busca Ingênua (Naive)": {
    worst: (n, m) => (n - m + 1) * m,
    best: (n, m) => n - m + 1,
    label: "O(n × m)",
  },
  "Rabin-Karp": {
    worst: (n, m) => (n - m + 1) * m,
    best: (n, m) => n + m,
    label: "O(n + m) médio",
  },
  "Knuth-Morris-Pratt (KMP)": {
    worst: (n, m) => n + m,
    best: (n, m) => n + m,
    label: "O(n + m)",
  },
  "Boyer-Moore (Bad Character)": {
    worst: (n, m) => n * m,
    best: (n, m) => Math.ceil(n / m),
    label: "O(n/m) melhor",
  },
};

export function getComplexityBounds(
  algorithmName: string,
  textLength: number,
  patternLength: number,
  actualComparisons: number,
): ComplexityBounds {
  const def = ALGORITHM_COMPLEXITY[algorithmName];
  if (!def) {
    return { worst: textLength * patternLength, best: textLength, efficiency: 1, label: "O(?)" };
  }

  const worst = def.worst(textLength, patternLength);
  const best = def.best(textLength, patternLength);
  const efficiency = worst > 0 ? actualComparisons / worst : 0;

  return { worst, best, efficiency, label: def.label };
}

export function formatAnalysis(
  algorithmName: string,
  textLength: number,
  patternLength: number,
  actualComparisons: number,
  naiveComparisons?: number,
): string[] {
  const bounds = getComplexityBounds(algorithmName, textLength, patternLength, actualComparisons);
  const lines: string[] = [
    `ANÁLISE: ${algorithmName}`,
    `─────────────────────────────────────────────────`,
    `Comprimento do texto:  ${textLength.toLocaleString()} chars`,
    `Comprimento do padrão: ${patternLength} chars`,
    `Complexidade teórica:  ${bounds.label}`,
    `Pior caso teórico:     ${bounds.worst.toLocaleString()} operações`,
    `Melhor caso teórico:   ${bounds.best.toLocaleString()} operações`,
    `Comparações reais:     ${actualComparisons.toLocaleString()}`,
    `Eficiência vs pior:    ${(bounds.efficiency * 100).toFixed(1)}% do pior caso`,
  ];

  if (naiveComparisons && naiveComparisons > 0) {
    const factor = (naiveComparisons / actualComparisons).toFixed(2);
    lines.push(`Comparação com Naive:  ${factor}× mais eficiente`);
  }

  return lines;
}
