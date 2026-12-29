export type VocabKind = 'word' | 'phrase';
export type DeckSourceType = 'starter' | 'image' | 'text' | 'manual';
export type QuizMode =
  | 'mixed'
  | 'context_cloze'
  | 'scenario_match'
  | 'paraphrase_nuance'
  | 'typing_context';

export type QuestionFormat =
  | 'context_cloze'
  | 'scenario_match'
  | 'paraphrase_nuance'
  | 'typing_context';

export type TimerPreset = 'standard' | 'fast' | 'off';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface VocabDeck {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  sourceType: DeckSourceType;
  wordCount: number;
  masteredCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface VocabWord {
  id: string;
  ownerId: string;
  deckId: string;
  term: string;
  ipa: string;
  meaning: string;
  kind: VocabKind;
  exampleNote: string;
  correctCount: number;
  wrongCount: number;
  streak: number;
  mastery: number; // 0 to 5
  lastPracticedAtMs?: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface PracticeSessionRecord {
  id: string;
  ownerId: string;
  deckId: string;
  deckTitle: string;
  mode: QuizMode;
  totalQuestions: number;
  correctAnswers: number;
  domainsUsed: string[];
  createdAtMs: number;
}

export interface ExtractedVocabItem {
  term: string;
  ipa: string;
  meaning: string;
  kind: VocabKind;
  exampleNote: string;
}

export interface ExtractedVocabResponse {
  suggestedTitle: string;
  suggestedDescription: string;
  items: ExtractedVocabItem[];
}

export interface QuizQuestion {
  id: string;
  wordId: string;
  targetTerm: string;
  targetIpa: string;
  targetMeaning: string;
  questionType: QuestionFormat;
  difficulty: DifficultyLevel;
  contextDomain: string;
  promptTitle: string;
  contextSentence: string;
  contextSecondary: string;
  options: string[];
  correctAnswer: string;
  acceptedAnswers: string[];
  fullEnglishSentence: string;
  vietnameseTranslation: string;
  explanation: string;
}

export interface QuizAnswerResult {
  question: QuizQuestion;
  userAnswer: string;
  isCorrect: boolean;
  timedOut?: boolean;
  responseTimeMs?: number;
}

export interface ActiveStudyQuestionContext {
  questionId: string;
  questionType: QuestionFormat;
  contextDomain: string;
  promptTitle: string;
  contextSentence: string;
  contextSecondary: string;
  options: string[];
  answered: boolean;
  targetTerm: string;
  targetMeaning: string;
  correctAnswer: string;
  fullEnglishSentence: string;
  explanation: string;
}

