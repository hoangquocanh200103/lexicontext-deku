import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  BUILTIN_STARTER_DECKS,
  normalizeDeckTitle,
  STARTER_DECK_ID,
  type StarterDeckBlueprint,
} from '../data/starterDeck';
import type {
  DeckSourceType,
  ExtractedVocabItem,
  PracticeSessionRecord,
  QuizMode,
  VocabDeck,
  VocabWord,
} from '../types';

// Validation constants synchronized verbatim with firebase-blueprint.json
export const SCHEMA_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  DECK_TITLE_MAX: 120,
  DECK_DESC_MAX: 400,
  WORD_TERM_MAX: 160,
  WORD_IPA_MAX: 100,
  WORD_MEANING_MAX: 240,
  WORD_NOTE_MAX: 300,
  MAX_WORDS_PER_DECK: 500,
  MAX_DOMAINS_PER_SESSION: 10,
  DOMAIN_STR_MAX: 80,
} as const;

const GUEST_STORAGE_KEY = 'lexicontext_guest_v1';

interface GuestSnapshot {
  decks: VocabDeck[];
  wordsByDeck: Record<string, VocabWord[]>;
  sessions: PracticeSessionRecord[];
  seenContexts: string[];
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const raw = `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return raw.slice(0, SCHEMA_LIMITS.ID_MAX);
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function toMs(value: unknown, fallback = Date.now()): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return fallback;
}

export function buildVirtualStarterDeck(
  bp: StarterDeckBlueprint,
  ownerId = 'guest',
  baseNow = Date.now(),
): { deck: VocabDeck; words: VocabWord[] } {
  const deckTimestamp = baseNow - bp.orderIndex * 1000;
  const deck: VocabDeck = {
    id: bp.id,
    ownerId,
    title: bp.title,
    description: bp.description,
    sourceType: 'starter',
    wordCount: bp.items.length,
    masteredCount: 0,
    createdAtMs: deckTimestamp,
    updatedAtMs: deckTimestamp,
  };

  const wordIdPrefix = bp.id === STARTER_DECK_ID ? 'starter_w' : `${bp.id}_w`;
  const words: VocabWord[] = bp.items.map((item, index) => ({
    id: `${wordIdPrefix}_${index + 1}`,
    ownerId,
    deckId: bp.id,
    term: item.term,
    ipa: item.ipa,
    meaning: item.meaning,
    kind: item.kind,
    exampleNote: item.exampleNote,
    correctCount: 0,
    wrongCount: 0,
    streak: 0,
    mastery: 0,
    createdAtMs: deckTimestamp + index,
    updatedAtMs: deckTimestamp + index,
  }));

  return { deck, words };
}

export function buildStarterGuestState(): GuestSnapshot {
  const now = Date.now();
  const decks: VocabDeck[] = [];
  const wordsByDeck: Record<string, VocabWord[]> = {};

  for (const bp of BUILTIN_STARTER_DECKS) {
    const built = buildVirtualStarterDeck(bp, 'guest', now);
    decks.push(built.deck);
    wordsByDeck[built.deck.id] = built.words;
  }

  return {
    decks,
    wordsByDeck,
    sessions: [],
    seenContexts: [],
  };
}

export function loadGuestState(): GuestSnapshot {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) {
      const initial = buildStarterGuestState();
      saveGuestState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<GuestSnapshot>;
    if (!Array.isArray(parsed.decks) || parsed.decks.length === 0) {
      const initial = buildStarterGuestState();
      saveGuestState(initial);
      return initial;
    }

    const decks = [...parsed.decks];
    const wordsByDeck: Record<string, VocabWord[]> = { ...(parsed.wordsByDeck ?? {}) };
    const existingTitles = new Set(decks.map((d) => normalizeDeckTitle(d.title)));
    const now = Date.now();
    let changed = false;

    for (const bp of BUILTIN_STARTER_DECKS) {
      if (!existingTitles.has(normalizeDeckTitle(bp.title))) {
        const built = buildVirtualStarterDeck(bp, 'guest', now);
        decks.push(built.deck);
        wordsByDeck[built.deck.id] = built.words;
        existingTitles.add(normalizeDeckTitle(bp.title));
        changed = true;
      }
    }

    const snapshot: GuestSnapshot = {
      decks,
      wordsByDeck,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      seenContexts: Array.isArray(parsed.seenContexts) ? parsed.seenContexts : [],
    };
    if (changed) {
      saveGuestState(snapshot);
    }
    return snapshot;
  } catch {
    return buildStarterGuestState();
  }
}

export function saveGuestState(snapshot: GuestSnapshot): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors in restricted iframe environments
  }
}

export function resetGuestState(): GuestSnapshot {
  const fresh = buildStarterGuestState();
  saveGuestState(fresh);
  return fresh;
}

export function computeNextMastery(
  word: VocabWord,
  isCorrect: boolean,
): {
  correctCount: number;
  wrongCount: number;
  streak: number;
  mastery: number;
} {
  if (isCorrect) {
    const streak = Math.min(1000, word.streak + 1);
    const mastery = Math.min(5, word.mastery + 1);
    return {
      correctCount: Math.min(100000, word.correctCount + 1),
      wrongCount: word.wrongCount,
      streak,
      mastery,
    };
  }
  return {
    correctCount: word.correctCount,
    wrongCount: Math.min(100000, word.wrongCount + 1),
    streak: 0,
    mastery: Math.max(0, word.mastery - 1),
  };
}

// --- Firestore Operations (Authenticated & Verified Users) ---

export async function fetchUserDecks(uid: string): Promise<VocabDeck[]> {
  const path = 'decks';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    const list: VocabDeck[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        title: String(data.title ?? ''),
        description: String(data.description ?? ''),
        sourceType: (data.sourceType ?? 'manual') as DeckSourceType,
        wordCount: Number(data.wordCount ?? 0),
        masteredCount: Number(data.masteredCount ?? 0),
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchDeckWords(uid: string, deckId: string): Promise<VocabWord[]> {
  const path = `decks/${deckId}/words`;
  try {
    const q = query(collection(db, 'decks', deckId, 'words'), where('ownerId', '==', uid), limit(500));
    const snap = await getDocs(q);
    const words: VocabWord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        deckId: String(data.deckId ?? deckId),
        term: String(data.term ?? ''),
        ipa: String(data.ipa ?? ''),
        meaning: String(data.meaning ?? ''),
        kind: data.kind === 'phrase' ? 'phrase' : 'word',
        exampleNote: String(data.exampleNote ?? ''),
        correctCount: Number(data.correctCount ?? 0),
        wrongCount: Number(data.wrongCount ?? 0),
        streak: Number(data.streak ?? 0),
        mastery: Number(data.mastery ?? 0),
        lastPracticedAtMs: data.lastPracticedAt ? toMs(data.lastPracticedAt) : undefined,
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return words.sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPracticeSessions(uid: string): Promise<PracticeSessionRecord[]> {
  const path = 'practiceSessions';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const sessions: PracticeSessionRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? uid),
        deckId: String(data.deckId ?? ''),
        deckTitle: String(data.deckTitle ?? ''),
        mode: (data.mode ?? 'mixed') as QuizMode,
        totalQuestions: Number(data.totalQuestions ?? 0),
        correctAnswers: Number(data.correctAnswers ?? 0),
        domainsUsed: Array.isArray(data.domainsUsed) ? data.domainsUsed.map(String) : [],
        createdAtMs: toMs(data.createdAt),
      };
    });
    return sessions.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudDeckWithWords(
  uid: string,
  params: {
    title: string;
    description: string;
    sourceType: DeckSourceType;
    items: ExtractedVocabItem[];
    initialProgress?: Array<{
      correctCount: number;
      wrongCount: number;
      streak: number;
      mastery: number;
    }>;
  },
): Promise<{ deck: VocabDeck; words: VocabWord[] }> {
  const deckId = makeSafeId('deck');
  const cleanTitle = clampString(params.title || 'Bộ từ vựng mới', SCHEMA_LIMITS.DECK_TITLE_MAX);
  const cleanDesc = clampString(params.description || '', SCHEMA_LIMITS.DECK_DESC_MAX);
  const cappedItems = params.items.slice(0, SCHEMA_LIMITS.MAX_WORDS_PER_DECK);

  const masteredCount = cappedItems.reduce((acc, _item, idx) => {
    const m = params.initialProgress?.[idx]?.mastery ?? 0;
    return acc + (m >= 4 ? 1 : 0);
  }, 0);

  const deckPath = `decks/${deckId}`;
  try {
    await setDoc(doc(db, 'decks', deckId), {
      ownerId: uid,
      title: cleanTitle,
      description: cleanDesc,
      sourceType: params.sourceType,
      wordCount: cappedItems.length,
      masteredCount: Math.min(masteredCount, cappedItems.length),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, deckPath);
  }

  const now = Date.now();
  const createdWords: VocabWord[] = [];
  const wordsPath = `decks/${deckId}/words`;

  // Commit in batches of 400 (well under Firestore 500 batch limit)
  for (let start = 0; start < cappedItems.length; start += 400) {
    const slice = cappedItems.slice(start, start + 400);
    const batch = writeBatch(db);
    slice.forEach((item, offset) => {
      const idx = start + offset;
      const wordId = makeSafeId(`w${idx}`);
      const progress = params.initialProgress?.[idx];
      const term = clampString(item.term, SCHEMA_LIMITS.WORD_TERM_MAX);
      const ipa = clampString(item.ipa, SCHEMA_LIMITS.WORD_IPA_MAX);
      const meaning = clampString(item.meaning, SCHEMA_LIMITS.WORD_MEANING_MAX);
      const exampleNote = clampString(item.exampleNote, SCHEMA_LIMITS.WORD_NOTE_MAX);
      const kind = item.kind === 'phrase' ? 'phrase' : 'word';
      const correctCount = Math.max(0, Math.min(100000, Math.floor(progress?.correctCount ?? 0)));
      const wrongCount = Math.max(0, Math.min(100000, Math.floor(progress?.wrongCount ?? 0)));
      const streak = Math.max(0, Math.min(1000, Math.floor(progress?.streak ?? 0)));
      const mastery = Math.max(0, Math.min(5, Math.floor(progress?.mastery ?? 0)));

      batch.set(doc(db, 'decks', deckId, 'words', wordId), {
        ownerId: uid,
        deckId,
        term,
        ipa,
        meaning,
        kind,
        exampleNote,
        correctCount,
        wrongCount,
        streak,
        mastery,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      createdWords.push({
        id: wordId,
        ownerId: uid,
        deckId,
        term,
        ipa,
        meaning,
        kind,
        exampleNote,
        correctCount,
        wrongCount,
        streak,
        mastery,
        createdAtMs: now + idx,
        updatedAtMs: now + idx,
      });
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, wordsPath);
    }
  }

  return {
    deck: {
      id: deckId,
      ownerId: uid,
      title: cleanTitle,
      description: cleanDesc,
      sourceType: params.sourceType,
      wordCount: createdWords.length,
      masteredCount: Math.min(masteredCount, createdWords.length),
      createdAtMs: now,
      updatedAtMs: now,
    },
    words: createdWords,
  };
}

export async function addCloudWordsToDeck(
  uid: string,
  deckId: string,
  items: ExtractedVocabItem[],
  currentWordCount: number,
  currentMasteredCount: number,
): Promise<VocabWord[]> {
  const remainingCapacity = Math.max(0, SCHEMA_LIMITS.MAX_WORDS_PER_DECK - currentWordCount);
  const toAdd = items.slice(0, remainingCapacity);
  if (toAdd.length === 0) return [];

  const now = Date.now();
  const added: VocabWord[] = [];
  const batch = writeBatch(db);

  toAdd.forEach((item, idx) => {
    const wordId = makeSafeId(`w${idx}`);
    const term = clampString(item.term, SCHEMA_LIMITS.WORD_TERM_MAX);
    const ipa = clampString(item.ipa, SCHEMA_LIMITS.WORD_IPA_MAX);
    const meaning = clampString(item.meaning, SCHEMA_LIMITS.WORD_MEANING_MAX);
    const exampleNote = clampString(item.exampleNote, SCHEMA_LIMITS.WORD_NOTE_MAX);
    const kind = item.kind === 'phrase' ? 'phrase' : 'word';

    batch.set(doc(db, 'decks', deckId, 'words', wordId), {
      ownerId: uid,
      deckId,
      term,
      ipa,
      meaning,
      kind,
      exampleNote,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      mastery: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    added.push({
      id: wordId,
      ownerId: uid,
      deckId,
      term,
      ipa,
      meaning,
      kind,
      exampleNote,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      mastery: 0,
      createdAtMs: now + idx,
      updatedAtMs: now + idx,
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `decks/${deckId}/words`);
  }

  await syncCloudDeckCounts(deckId, currentWordCount + added.length, currentMasteredCount);
  return added;
}

export async function syncCloudDeckCounts(
  deckId: string,
  wordCount: number,
  masteredCount: number,
): Promise<void> {
  const safeWordCount = Math.max(0, Math.min(SCHEMA_LIMITS.MAX_WORDS_PER_DECK, Math.floor(wordCount)));
  const safeMastered = Math.max(0, Math.min(safeWordCount, Math.floor(masteredCount)));
  const path = `decks/${deckId}`;
  try {
    await updateDoc(doc(db, 'decks', deckId), {
      wordCount: safeWordCount,
      masteredCount: safeMastered,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudWordContent(
  deckId: string,
  wordId: string,
  fields: {
    term: string;
    ipa: string;
    meaning: string;
    kind: 'word' | 'phrase';
    exampleNote: string;
  },
): Promise<void> {
  const path = `decks/${deckId}/words/${wordId}`;
  try {
    await updateDoc(doc(db, 'decks', deckId, 'words', wordId), {
      term: clampString(fields.term, SCHEMA_LIMITS.WORD_TERM_MAX),
      ipa: clampString(fields.ipa, SCHEMA_LIMITS.WORD_IPA_MAX),
      meaning: clampString(fields.meaning, SCHEMA_LIMITS.WORD_MEANING_MAX),
      kind: fields.kind === 'phrase' ? 'phrase' : 'word',
      exampleNote: clampString(fields.exampleNote, SCHEMA_LIMITS.WORD_NOTE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudWordProgress(
  deckId: string,
  wordId: string,
  stats: {
    correctCount: number;
    wrongCount: number;
    streak: number;
    mastery: number;
  },
): Promise<void> {
  const path = `decks/${deckId}/words/${wordId}`;
  try {
    await updateDoc(doc(db, 'decks', deckId, 'words', wordId), {
      correctCount: Math.max(0, Math.min(100000, Math.floor(stats.correctCount))),
      wrongCount: Math.max(0, Math.min(100000, Math.floor(stats.wrongCount))),
      streak: Math.max(0, Math.min(1000, Math.floor(stats.streak))),
      mastery: Math.max(0, Math.min(5, Math.floor(stats.mastery))),
      lastPracticedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudWord(
  deckId: string,
  wordId: string,
  nextWordCount: number,
  nextMasteredCount: number,
): Promise<void> {
  const path = `decks/${deckId}/words/${wordId}`;
  try {
    await deleteDoc(doc(db, 'decks', deckId, 'words', wordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await syncCloudDeckCounts(deckId, nextWordCount, nextMasteredCount);
}

export async function deleteCloudDeck(uid: string, deckId: string): Promise<void> {
  const wordsPath = `decks/${deckId}/words`;
  try {
    const q = query(collection(db, 'decks', deckId, 'words'), where('ownerId', '==', uid), limit(500));
    const snap = await getDocs(q);
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, wordsPath);
  }

  const deckPath = `decks/${deckId}`;
  try {
    await deleteDoc(doc(db, 'decks', deckId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, deckPath);
  }
}

export async function recordCloudPracticeSession(
  uid: string,
  params: {
    deckId: string;
    deckTitle: string;
    mode: QuizMode;
    totalQuestions: number;
    correctAnswers: number;
    domainsUsed: string[];
  },
): Promise<PracticeSessionRecord> {
  const sessionId = makeSafeId('sess');
  const safeTotal = Math.max(1, Math.min(50, Math.floor(params.totalQuestions)));
  const safeCorrect = Math.max(0, Math.min(safeTotal, Math.floor(params.correctAnswers)));
  const safeDomains = Array.from(
    new Set(
      params.domainsUsed
        .map((d) => clampString(d, SCHEMA_LIMITS.DOMAIN_STR_MAX))
        .filter(Boolean),
    ),
  ).slice(0, SCHEMA_LIMITS.MAX_DOMAINS_PER_SESSION);

  const safeTitle = clampString(params.deckTitle || 'Bộ từ vựng', SCHEMA_LIMITS.DECK_TITLE_MAX);
  const path = `practiceSessions/${sessionId}`;

  try {
    await setDoc(doc(db, 'practiceSessions', sessionId), {
      ownerId: uid,
      deckId: params.deckId,
      deckTitle: safeTitle,
      mode: params.mode,
      totalQuestions: safeTotal,
      correctAnswers: safeCorrect,
      domainsUsed: safeDomains,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: sessionId,
    ownerId: uid,
    deckId: params.deckId,
    deckTitle: safeTitle,
    mode: params.mode,
    totalQuestions: safeTotal,
    correctAnswers: safeCorrect,
    domainsUsed: safeDomains,
    createdAtMs: Date.now(),
  };
}
