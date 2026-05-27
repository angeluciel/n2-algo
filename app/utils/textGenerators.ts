// ──────────────────────────────────────────────────────────────────────────────
// Text generators for benchmarking — each returns a { text, pattern } pair.
// ──────────────────────────────────────────────────────────────────────────────

function repeat(s: string, n: number): string {
  return Array.from({ length: n }, () => s).join("");
}

function randomChar(charset: string): string {
  return charset[Math.floor(Math.random() * charset.length)];
}

function randomString(charset: string, len: number): string {
  return Array.from({ length: len }, () => randomChar(charset)).join("");
}

export interface TextSample {
  text: string;
  pattern: string;
  label: string;
}

export const TextGenerators = {
  /**
   * Random lowercase text with a rare pattern — favours Boyer-Moore's skip heuristic.
   */
  randomWithRarePattern(size: number): TextSample {
    const charset = "abcdefghijklmnopqrstuvwxyz ";
    const text = randomString(charset, size);
    const pattern = randomString("xyzqw", Math.min(5, Math.floor(size / 10)));
    return { text, pattern, label: "Texto aleatório (padrão raro)" };
  },

  /**
   * Repetitive text with a pattern that almost matches everywhere — worst case for Naive.
   */
  repetitiveWorstCase(size: number): TextSample {
    const unit = "a";
    const text = repeat(unit, size);
    const pattern = repeat(unit, Math.min(10, Math.floor(size / 5))) + "b";
    return { text, pattern, label: "Texto repetitivo (pior caso Naive)" };
  },

  /**
   * DNA-like text (ATCG alphabet) — common in bioinformatics benchmarks.
   */
  dnaSample(size: number): TextSample {
    const text = randomString("ATCG", size);
    const pattern = randomString("ATCG", Math.min(8, Math.floor(size / 20)));
    return { text, pattern, label: "DNA (ATCG)" };
  },

  /**
   * Simulated Portuguese text — words from a small corpus repeated to fill size.
   */
  portugueseText(size: number): TextSample {
    const words = [
      "algoritmo", "busca", "padrão", "texto", "comparação",
      "eficiência", "complexidade", "computação", "dados", "estrutura",
      "processo", "sistema", "método", "análise", "resultado",
    ];
    let text = "";
    while (text.length < size) {
      text += words[Math.floor(Math.random() * words.length)] + " ";
    }
    text = text.slice(0, size);
    const pattern = words[Math.floor(Math.random() * words.length)];
    return { text, pattern, label: "Texto em português" };
  },
};

export const BENCHMARK_SIZES = [100, 500, 1_000, 5_000, 10_000, 50_000] as const;
export type BenchmarkSize = (typeof BENCHMARK_SIZES)[number];
