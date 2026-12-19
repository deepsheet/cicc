export type RelationType =
  | 'start'
  | 'add-prefix'
  | 'add-suffix'
  | 'replace-prefix'
  | 'replace-spelling'
  | 'replace-letter'
  | 'replace-and-add';

export interface PhoneticPart {
  text: string;
  highlight: boolean;
}

export interface SpellingPart {
  text: string;
  core: boolean;
}

export const WORD_STAGES = ['小学', '初中', '高中', '大学', '其他'] as const;

export type WordStage = (typeof WORD_STAGES)[number];

export interface WordEntry {
  word: string;
  stage: WordStage;
  phonetic: string;
  phoneticParts: PhoneticPart[];
  meaning: string;
  emoji: string;
  relation: string;
  relationType: RelationType;
  note: string;
  spellingParts: SpellingPart[];
}

export interface WordChain {
  id: string;
  anchor: string;
  title: string;
  coreSpellings: string;
  words: WordEntry[];
}

export interface ChainProgress {
  mastered: string[];
}

export interface ProgressSettings {
  autoSpeak: boolean;
}

export type Attempt = {
  word: string;
  time: number;
  kind: 'independent' | 'hint' | 'miss';
  review: boolean;
};
export interface ProgressState {
  attempts?: Attempt[];
  resume?: {
    id: string;
    stage: string;
    offset: number;
    phase: 'learn' | 'build' | 'recall';
    index: number;
  };
  version: 1;
  reviews?: Record<string, { due: number; level: number }>;
  chains: Record<string, ChainProgress>;
  settings: ProgressSettings;
}

export interface AppSettings {
  autoSpeak: boolean;
}

export interface ReviewItem {
  chain: WordChain;
  word: WordEntry;
  wordIndex: number;
}
