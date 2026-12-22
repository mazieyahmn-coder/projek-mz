export type ViewId =
  | 'home'
  | 'bab-1'
  | 'bab-2'
  | 'bab-3'
  | 'bab-4'
  | 'bab-5'
  | 'glosari'
  | 'kuiz';

export interface ExampleItem {
  phrase: string;
  meaning?: string;
  direction?: 'B → A' | 'A → B' | 'A, B' | 'Setara' | 'Klasik';
  context?: string;
}

export interface ComparisonTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface BookQuote {
  text: string;
  source: string;
}

export interface LessonCard {
  id: string;
  code: string;
  title: string;
  pages: string;
  summary: string;
  points?: string[];
  examples?: ExampleItem[];
  table?: ComparisonTable;
  quote?: BookQuote;
  callout?: {
    label: string;
    text: string;
  };
  readText: string;
  explainText: string;
}

export interface ChapterData {
  id: Exclude<ViewId, 'home' | 'glosari' | 'kuiz'>;
  number: number;
  shortTitle: string;
  title: string;
  pages: string;
  subtitle: string;
  introAudio: string;
  cards: LessonCard[];
}

export interface GlossaryEntry {
  term: string;
  direction: 'B → A' | 'A → B' | 'A, B' | 'A → B, B → A' | 'A, B → A';
  meaning: string;
  note?: string;
  fromLampiran?: boolean;
  audioText: string;
}

export interface QuizQuestion {
  id: string;
  chapter: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  audioText: string;
  explainAudio: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  navTarget?: ViewId;
  navSectionId?: string;
  navLabel?: string;
  timestamp: number;
}
