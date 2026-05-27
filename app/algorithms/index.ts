export type { SearchStrategy, SearchResult, SearchStep, AuxiliaryData, CellState } from "./types";
export { NaiveSearch } from "./NaiveSearch";
export { RabinKarpSearch } from "./RabinKarpSearch";
export { KMPSearch } from "./KMPSearch";
export { BoyerMooreSearch } from "./BoyerMooreSearch";
export { SearchContext } from "./SearchContext";

import { NaiveSearch } from "./NaiveSearch";
import { RabinKarpSearch } from "./RabinKarpSearch";
import { KMPSearch } from "./KMPSearch";
import { BoyerMooreSearch } from "./BoyerMooreSearch";
import type { SearchStrategy } from "./types";

export const ALL_ALGORITHMS: SearchStrategy[] = [
  new NaiveSearch(),
  new RabinKarpSearch(),
  new KMPSearch(),
  new BoyerMooreSearch(),
];

export const ALGORITHM_MAP: Record<string, SearchStrategy> = {
  naive: new NaiveSearch(),
  "rabin-karp": new RabinKarpSearch(),
  kmp: new KMPSearch(),
  "boyer-moore": new BoyerMooreSearch(),
};

export const ALGORITHM_KEYS = ["naive", "rabin-karp", "kmp", "boyer-moore"] as const;
export type AlgorithmKey = (typeof ALGORITHM_KEYS)[number];

export const EXAMPLE_TEXT = `It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way. — Charles Dickens, A Tale of Two Cities`;

export const EXAMPLE_PATTERN = "the";
