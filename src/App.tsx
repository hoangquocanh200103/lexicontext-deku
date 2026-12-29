import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ChevronDown,
  Cloud,
  Flame,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  Search,
  Shuffle,
} from 'lucide-react';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  buildStreakSummary,
  clearStreakData,
  createDefaultStreakData,
  evaluateStreakAndDemotion,
  getLocalDateKey,
  loadStreakData,
  mergeActivityDatesIntoStreak,
  recordStudyActivityToday,
  recoverPenaltyOnCorrect,
  saveStreakData,
  type PersistedStreakData,
} from './lib/streakStore';
import { getCatBreedForLevel, TOTAL_CAT_LEVELS } from './lib/catLevels';
import {
  addCloudWordsToDeck,
  buildVirtualStarterDeck,
  computeNextMastery,
  createCloudDeckWithWords,
  deleteCloudDeck,
  deleteCloudWord,
  fetchDeckWords,
  fetchPracticeSessions,
  fetchUserDecks,
  loadGuestState,
  makeSafeId,
  recordCloudPracticeSession,
  resetGuestState,
  saveGuestState,
  syncCloudDeckCounts,
  updateCloudWordContent,
  updateCloudWordProgress,
} from './lib/firestoreStore';
import {
  BUILTIN_STARTER_DECKS,
  getStarterDeckMetaByTitle,
  isBuiltinStarterDeckTitle,
  normalizeDeckTitle,
  STARTER_CATEGORY_LABEL,
  STARTER_DECK_ID,
  TOEIC_CATEGORY_LABEL,
  TOTAL_BUILTIN_VOCAB_COUNT,
} from './data/starterDeck';
import { QuizStage } from './components/QuizStage';
import { DeckLibraryView } from './components/DeckLibraryView';
import { ProgressView } from './components/ProgressView';
import { UploadVocabModal } from './components/UploadVocabModal';
import { CatFeedingCompanion } from './components/ChibiCompanion';
import { GeminiTutorCard } from './components/GeminiTutorCard';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import type {
  ActiveStudyQuestionContext,
  DeckSourceType,
  ExtractedVocabItem,
  PracticeSessionRecord,
  QuizAnswerResult,
  QuizMode,
  VocabDeck,
  VocabKind,
  VocabWord,
} from './types';

type ActiveTab = 'practice' | 'library' | 'progress';

const DAILY_CAT_FEED_KEY = 'lexicontext_daily_cat_feed_v1';

function getScopedCatFeedKey(scopeKey: string): string {
  return `${DAILY_CAT_FEED_KEY}_${scopeKey}`;
}

function loadTodayCatFeedCount(scopeKey = 'guest'): number {
  try {
    const raw = localStorage.getItem(getScopedCatFeedKey(scopeKey));
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    if (parsed.date === getLocalDateKey() && typeof parsed.count === 'number' && parsed.count >= 0) {
      return Math.floor(parsed.count);
    }
  } catch {
    // Ignore storage read issues
  }
  return 0;
}

function saveTodayCatFeedCount(count: number, scopeKey = 'guest') {
  try {
    localStorage.setItem(
      getScopedCatFeedKey(scopeKey),
      JSON.stringify({ date: getLocalDateKey(), count }),
    );
  } catch {
    // Ignore storage quota issues
  }
}

function clearTodayCatFeedCount(scopeKey = 'guest') {
  try {
    localStorage.removeItem(getScopedCatFeedKey(scopeKey));
    if (scopeKey === 'guest') {
      localStorage.removeItem(DAILY_CAT_FEED_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

const ADMIN_EMAIL = 'hoangquocanh200103@gmail.com';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const isAdmin = Boolean(
    user?.email && user.email.trim().toLowerCase() === ADMIN_EMAIL,
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('practice');
  const [renderedTab, setRenderedTab] = useState<ActiveTab>('practice');
  const [tabTransitioning, setTabTransitioning] = useState(false);
  const tabTimerRef = useRef<number | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    if (!isAdmin && uploadOpen) {
      setUploadOpen(false);
    }
  }, [isAdmin, uploadOpen]);

  function switchTab(nextTab: ActiveTab) {
    if (nextTab === activeTab && nextTab === renderedTab) return;
    setActiveTab(nextTab);
    if (tabTimerRef.current) window.clearTimeout(tabTimerRef.current);
    setTabTransitioning(true);
    tabTimerRef.current = window.setTimeout(() => {
      setRenderedTab(nextTab);
      tabTimerRef.current = window.setTimeout(() => {
        setTabTransitioning(false);
      }, 24);
    }, 145);
  }

  useEffect(() => {
    return () => {
      if (tabTimerRef.current) window.clearTimeout(tabTimerRef.current);
    };
  }, []);

  // Core data state (works seamlessly in guest mode OR synced to Firestore)
  const [decks, setDecks] = useState<VocabDeck[]>(() => loadGuestState().decks);
  const [wordsByDeck, setWordsByDeck] = useState<Record<string, VocabWord[]>>(
    () => loadGuestState().wordsByDeck,
  );
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>(
    () => loadGuestState().sessions,
  );
  const [seenContexts, setSeenContexts] = useState<string[]>(
    () => loadGuestState().seenContexts,
  );
  const [activeDeckId, setActiveDeckId] = useState<string | null>(
    () => loadGuestState().decks[0]?.id ?? null,
  );

  const [autoStartWordIds, setAutoStartWordIds] = useState<string[] | null>(null);
  const [activeStudyQuestion, setActiveStudyQuestion] =
    useState<ActiveStudyQuestionContext | null>(null);
  const [homeResetSignal, setHomeResetSignal] = useState(0);
  const [celebratePulse, setCelebratePulse] = useState(0);
  const storageScope = user?.uid ?? 'guest';
  const [todayFedCount, setTodayFedCount] = useState<number>(() => loadTodayCatFeedCount('guest'));
  const [streakData, setStreakData] = useState<PersistedStreakData>(() => loadStreakData('guest'));
  const [streakMenuOpen, setStreakMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [starterGroupExpanded, setStarterGroupExpanded] = useState(true);
  const [toeicGroupExpanded, setToeicGroupExpanded] = useState(true);
  const [customGroupExpanded, setCustomGroupExpanded] = useState(true);
  const [toeicSearchQuery, setToeicSearchQuery] = useState('');
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const streakMenuRef = useRef<HTMLDivElement | null>(null);
  const isLoggingOutRef = useRef(false);
  const activeDataOwnerRef = useRef<string>('guest');

  function handleGoHome() {
    setUploadOpen(false);
    setAccountMenuOpen(false);
    setStreakMenuOpen(false);
    setAutoStartWordIds(null);
    switchTab('practice');
    setHomeResetSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    if (!accountMenuOpen && !streakMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      if (streakMenuRef.current && !streakMenuRef.current.contains(e.target as Node)) {
        setStreakMenuOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
        setStreakMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [accountMenuOpen, streakMenuOpen]);

  // Guard against double-seeding & duplicate lazy materialization of virtual starter decks
  const seededUidRef = useRef<string | null>(null);
  const materializingRef = useRef<
    Map<string, Promise<{ deckId: string; wordIdMap: Record<string, string> }>>
  >(new Map());
  const materializedDeckIdMapRef = useRef<Record<string, string>>({});
  const materializedWordIdMapRef = useRef<Record<string, string>>({});

  function isVirtualStarterDeckId(deckId: string): boolean {
    return deckId.startsWith('starter_');
  }

  async function ensureCloudDeckMaterialized(
    uid: string,
    virtualDeckId: string,
    overrideWords?: VocabWord[],
  ): Promise<{ deckId: string; wordIdMap: Record<string, string> }> {
    const alreadyMapped = materializedDeckIdMapRef.current[virtualDeckId];
    if (alreadyMapped) {
      return { deckId: alreadyMapped, wordIdMap: materializedWordIdMapRef.current };
    }

    const inFlight = materializingRef.current.get(virtualDeckId);
    if (inFlight) return inFlight;

    const targetDeck = decks.find((d) => d.id === virtualDeckId);
    const sourceWords = overrideWords ?? wordsByDeck[virtualDeckId] ?? [];

    const promise = (async () => {
      const res = await createCloudDeckWithWords(uid, {
        title: targetDeck?.title ?? 'Bộ từ vựng',
        description: targetDeck?.description ?? '',
        sourceType: targetDeck?.sourceType ?? 'starter',
        items: sourceWords.map((w) => ({
          term: w.term,
          ipa: w.ipa,
          meaning: w.meaning,
          kind: w.kind,
          exampleNote: w.exampleNote,
        })),
        initialProgress: sourceWords.map((w) => ({
          correctCount: w.correctCount,
          wrongCount: w.wrongCount,
          streak: w.streak,
          mastery: w.mastery,
        })),
      });

      const wordIdMap: Record<string, string> = {};
      sourceWords.forEach((oldWord, idx) => {
        const newWord = res.words[idx];
        if (newWord) {
          wordIdMap[oldWord.id] = newWord.id;
          materializedWordIdMapRef.current[oldWord.id] = newWord.id;
        }
      });
      materializedDeckIdMapRef.current[virtualDeckId] = res.deck.id;

      // Swap virtual deck & word IDs in state while preserving any concurrent optimistic progress updates
      setDecks((prev) =>
        prev.map((d) => (d.id === virtualDeckId ? { ...res.deck, masteredCount: d.masteredCount } : d)),
      );
      setWordsByDeck((prev) => {
        const latestLocal = prev[virtualDeckId] ?? sourceWords;
        const mergedWords = res.words.map((cloudW, idx) => {
          const localW = latestLocal[idx];
          if (!localW) return cloudW;
          return {
            ...cloudW,
            correctCount: Math.max(cloudW.correctCount, localW.correctCount),
            wrongCount: Math.max(cloudW.wrongCount, localW.wrongCount),
            streak: localW.streak,
            mastery: localW.mastery,
            lastPracticedAtMs: localW.lastPracticedAtMs ?? cloudW.lastPracticedAtMs,
          };
        });
        const next = { ...prev };
        delete next[virtualDeckId];
        next[res.deck.id] = mergedWords;
        return next;
      });
      setActiveDeckId((prev) => (prev === virtualDeckId ? res.deck.id : prev));

      return { deckId: res.deck.id, wordIdMap };
    })();

    materializingRef.current.set(virtualDeckId, promise);
    try {
      return await promise;
    } finally {
      materializingRef.current.delete(virtualDeckId);
    }
  }

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Persist guest snapshot ONLY when signed out and state genuinely belongs to guest mode
  useEffect(() => {
    if (!authReady || user || isLoggingOutRef.current || activeDataOwnerRef.current !== 'guest') {
      return;
    }
    saveGuestState({
      decks,
      wordsByDeck,
      sessions,
      seenContexts: Array.from(new Set(seenContexts)).slice(-90),
    });
  }, [authReady, user, decks, wordsByDeck, sessions, seenContexts]);

  // Load cloud data on sign-in with Lazy Cloud Materialization for built-in decks
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    activeDataOwnerRef.current = user.uid;
    materializedDeckIdMapRef.current = {};
    materializedWordIdMapRef.current = {};
    materializingRef.current.clear();

    // Immediately switch streak & daily cat feed count to this account's isolated scope
    setStreakData(loadStreakData(user.uid));
    setTodayFedCount(loadTodayCatFeedCount(user.uid));

    async function loadCloudData(currentUser: User) {
      setSyncingCloud(true);
      setAuthNotice(null);
      try {
        let cloudDecks = await fetchUserDecks(currentUser.uid);
        const loadedWordsMap: Record<string, VocabWord[]> = {};

        // First-time sign-in with empty cloud account: migrate only custom decks, progressed decks, or default starter deck
        if (cloudDecks.length === 0 && seededUidRef.current !== currentUser.uid) {
          seededUidRef.current = currentUser.uid;
          const guest = loadGuestState();
          const createdDecks: VocabDeck[] = [];

          for (const gDeck of guest.decks) {
            const gWords = guest.wordsByDeck[gDeck.id] ?? [];
            const isBuiltin = isBuiltinStarterDeckTitle(gDeck.title);
            const hasProgress = gWords.some(
              (w) => w.correctCount > 0 || w.wrongCount > 0 || w.mastery > 0,
            );
            if (isBuiltin && !hasProgress && gDeck.id !== STARTER_DECK_ID) {
              continue;
            }
            const res = await createCloudDeckWithWords(currentUser.uid, {
              title: gDeck.title,
              description: gDeck.description,
              sourceType: gDeck.sourceType,
              items: gWords.map((w) => ({
                term: w.term,
                ipa: w.ipa,
                meaning: w.meaning,
                kind: w.kind,
                exampleNote: w.exampleNote,
              })),
              initialProgress: gWords.map((w) => ({
                correctCount: w.correctCount,
                wrongCount: w.wrongCount,
                streak: w.streak,
                mastery: w.mastery,
              })),
            });
            createdDecks.push(res.deck);
            loadedWordsMap[res.deck.id] = res.words;
          }
          cloudDecks = createdDecks;
        }

        // Preserve user's existing most-recent cloud deck as default active deck
        const preferredDeckId = cloudDecks[0]?.id ?? null;

        // Append any built-in decks missing from cloud as instant in-memory virtual decks (0 Firestore writes on login)
        const existingTitles = new Set(cloudDecks.map((d) => normalizeDeckTitle(d.title)));
        const virtualDecks: VocabDeck[] = [];
        const now = Date.now();
        for (const bp of BUILTIN_STARTER_DECKS) {
          if (!existingTitles.has(normalizeDeckTitle(bp.title))) {
            const built = buildVirtualStarterDeck(bp, currentUser.uid, now);
            virtualDecks.push(built.deck);
            loadedWordsMap[built.deck.id] = built.words;
            existingTitles.add(normalizeDeckTitle(bp.title));
          }
        }

        const mergedDecks = [...cloudDecks, ...virtualDecks];
        const firstDeckId = preferredDeckId ?? mergedDecks[0]?.id ?? null;

        const [firstWords, cloudSessions] = await Promise.all([
          firstDeckId
            ? loadedWordsMap[firstDeckId]
              ? Promise.resolve(loadedWordsMap[firstDeckId])
              : fetchDeckWords(currentUser.uid, firstDeckId)
            : Promise.resolve([]),
          fetchPracticeSessions(currentUser.uid),
        ]);

        if (!cancelled) {
          setDecks(mergedDecks);
          setWordsByDeck(
            firstDeckId
              ? { ...loadedWordsMap, [firstDeckId]: firstWords }
              : loadedWordsMap,
          );
          setActiveDeckId(firstDeckId);
          setSessions(cloudSessions);
        }
      } catch (err) {
        if (!cancelled) {
          setAuthNotice(
            err instanceof Error
              ? err.message
              : 'Không thể đồng bộ dữ liệu đám mây lúc này.',
          );
        }
      } finally {
        if (!cancelled) setSyncingCloud(false);
      }
    }

    void loadCloudData(user);
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Lazy-load words when switching to another materialized cloud deck
  useEffect(() => {
    if (!user || !activeDeckId) return;
    if (isVirtualStarterDeckId(activeDeckId)) return;
    if (wordsByDeck[activeDeckId]) return;
    let cancelled = false;

    async function loadWords(uid: string, deckId: string) {
      try {
        const loaded = await fetchDeckWords(uid, deckId);
        if (!cancelled) {
          setWordsByDeck((prev) => ({ ...prev, [deckId]: loaded }));
        }
      } catch (err) {
        if (!cancelled) {
          setAuthNotice(err instanceof Error ? err.message : 'Không tải được từ vựng của bộ này.');
        }
      }
    }

    void loadWords(user.uid, activeDeckId);
    return () => {
      cancelled = true;
    };
  }, [user, activeDeckId, wordsByDeck]);

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? decks[0] ?? null,
    [decks, activeDeckId],
  );

  const groupedDecks = useMemo(() => {
    const tranhTaNguoi: Array<{ deck: VocabDeck; orderIndex: number }> = [];
    const toeic: Array<{ deck: VocabDeck; orderIndex: number }> = [];
    const custom: VocabDeck[] = [];
    for (const d of decks) {
      const meta = getStarterDeckMetaByTitle(d.title);
      if (meta) {
        if (meta.category === TOEIC_CATEGORY_LABEL) {
          toeic.push({ deck: d, orderIndex: meta.orderIndex });
        } else {
          tranhTaNguoi.push({ deck: d, orderIndex: meta.orderIndex });
        }
      } else {
        custom.push(d);
      }
    }
    tranhTaNguoi.sort((a, b) => a.orderIndex - b.orderIndex);
    toeic.sort((a, b) => a.orderIndex - b.orderIndex);
    return {
      tranhTaNguoiDecks: tranhTaNguoi.map((item) => item.deck),
      toeicDecks: toeic.map((item) => item.deck),
      customDecks: custom,
    };
  }, [decks]);

  const filteredToeicDecks = useMemo(() => {
    const q = toeicSearchQuery.trim().toLowerCase();
    if (!q) return groupedDecks.toeicDecks;
    return groupedDecks.toeicDecks.filter((d) => d.title.toLowerCase().includes(q));
  }, [groupedDecks.toeicDecks, toeicSearchQuery]);

  const activeWords = useMemo(
    () => (activeDeck ? wordsByDeck[activeDeck.id] ?? [] : []),
    [activeDeck, wordsByDeck],
  );

  const masteredInActive = useMemo(
    () => activeWords.filter((w) => w.mastery >= 4).length,
    [activeWords],
  );

  const learningInActive = useMemo(
    () => activeWords.filter((w) => w.mastery >= 1 && w.mastery < 4).length,
    [activeWords],
  );

  const notStartedInActive = useMemo(
    () => activeWords.filter((w) => w.mastery === 0).length,
    [activeWords],
  );

  // Sync today's fed count with words already practiced correctly today (e.g. after cloud load)
  useEffect(() => {
    if (isLoggingOutRef.current) return;
    if (activeDataOwnerRef.current !== storageScope) return;
    const todayKey = getLocalDateKey();
    const practicedToday = activeWords.filter(
      (w) =>
        w.correctCount > 0 &&
        ((w.lastPracticedAtMs && getLocalDateKey(w.lastPracticedAtMs) === todayKey) ||
          (w.updatedAtMs && w.updatedAtMs !== w.createdAtMs && getLocalDateKey(w.updatedAtMs) === todayKey)),
    ).length;

    if (practicedToday > 0) {
      setTodayFedCount((prev) => {
        const next = Math.max(prev, practicedToday);
        if (next !== prev) saveTodayCatFeedCount(next, storageScope);
        return next;
      });
    }
  }, [activeWords, storageScope]);

  const nextToReview = useMemo(() => {
    return [...activeWords]
      .filter((w) => w.mastery < 4)
      .sort((a, b) => a.mastery - b.mastery || b.wrongCount - a.wrongCount)
      .slice(0, 4);
  }, [activeWords]);

  async function handleGoogleLogin() {
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('Không thể đăng nhập Google lúc này. Vui lòng thử lại.');
      }
    }
  }

  async function handleLogout() {
    isLoggingOutRef.current = true;
    try {
      await signOutUser();

      // Clear cloud refs and reset all guest progress, streak, and cat feeding state back to 0
      seededUidRef.current = null;
      materializedDeckIdMapRef.current = {};
      materializedWordIdMapRef.current = {};
      materializingRef.current.clear();

      clearStreakData('guest');
      clearTodayCatFeedCount('guest');
      const freshGuest = resetGuestState();

      activeDataOwnerRef.current = 'guest';
      setDecks(freshGuest.decks);
      setWordsByDeck(freshGuest.wordsByDeck);
      setSessions([]);
      setSeenContexts([]);
      setActiveDeckId(freshGuest.decks[0]?.id ?? null);
      setAutoStartWordIds(null);
      setActiveStudyQuestion(null);
      setTodayFedCount(0);
      setStreakData(createDefaultStreakData());
      setHomeResetSignal((n) => n + 1);
    } finally {
      window.setTimeout(() => {
        isLoggingOutRef.current = false;
      }, 0);
    }
  }

  async function handleSaveNewDeck(params: {
    title: string;
    description: string;
    sourceType: DeckSourceType;
    items: ExtractedVocabItem[];
  }) {
    if (!isAdmin) return;
    if (user) {
      const { deck, words } = await createCloudDeckWithWords(user.uid, params);
      setDecks((prev) => [deck, ...prev]);
      setWordsByDeck((prev) => ({ ...prev, [deck.id]: words }));
      setActiveDeckId(deck.id);
      switchTab('practice');
      return;
    }

    const now = Date.now();
    const deckId = makeSafeId('deck');
    const newDeck: VocabDeck = {
      id: deckId,
      ownerId: 'guest',
      title: params.title,
      description: params.description,
      sourceType: params.sourceType,
      wordCount: params.items.length,
      masteredCount: 0,
      createdAtMs: now,
      updatedAtMs: now,
    };
    const newWords: VocabWord[] = params.items.map((it, idx) => ({
      id: makeSafeId(`w${idx}`),
      ownerId: 'guest',
      deckId,
      term: it.term,
      ipa: it.ipa,
      meaning: it.meaning,
      kind: it.kind,
      exampleNote: it.exampleNote,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      mastery: 0,
      createdAtMs: now + idx,
      updatedAtMs: now + idx,
    }));

    setDecks((prev) => [newDeck, ...prev]);
    setWordsByDeck((prev) => ({ ...prev, [deckId]: newWords }));
    setActiveDeckId(deckId);
    switchTab('practice');
  }

  async function handleAppendToDeck(deckId: string, items: ExtractedVocabItem[]) {
    if (!isAdmin) return;
    const targetDeck = decks.find((d) => d.id === deckId);
    if (!targetDeck) return;

    if (user) {
      let targetCloudDeckId = materializedDeckIdMapRef.current[deckId] ?? deckId;
      if (isVirtualStarterDeckId(targetCloudDeckId)) {
        const mat = await ensureCloudDeckMaterialized(user.uid, targetCloudDeckId);
        targetCloudDeckId = mat.deckId;
      }
      const existingList =
        wordsByDeck[targetCloudDeckId] ?? (await fetchDeckWords(user.uid, targetCloudDeckId));
      const added = await addCloudWordsToDeck(
        user.uid,
        targetCloudDeckId,
        items,
        existingList.length,
        existingList.filter((w) => w.mastery >= 4).length,
      );
      const updatedList = [...existingList, ...added];
      setWordsByDeck((prev) => ({ ...prev, [targetCloudDeckId]: updatedList }));
      setDecks((prev) =>
        prev.map((d) =>
          d.id === targetCloudDeckId
            ? { ...d, wordCount: updatedList.length, updatedAtMs: Date.now() }
            : d,
        ),
      );
      setActiveDeckId(targetCloudDeckId);
      return;
    }

    const now = Date.now();
    const existingList = wordsByDeck[deckId] ?? [];
    const added: VocabWord[] = items.map((it, idx) => ({
      id: makeSafeId(`w${idx}`),
      ownerId: 'guest',
      deckId,
      term: it.term,
      ipa: it.ipa,
      meaning: it.meaning,
      kind: it.kind,
      exampleNote: it.exampleNote,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      mastery: 0,
      createdAtMs: now + idx,
      updatedAtMs: now + idx,
    }));
    const updatedList = [...existingList, ...added];
    setWordsByDeck((prev) => ({ ...prev, [deckId]: updatedList }));
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? { ...d, wordCount: updatedList.length, updatedAtMs: now }
          : d,
      ),
    );
    setActiveDeckId(deckId);
  }

  function handleRecordAnswer(wordId: string, isCorrect: boolean) {
    if (!activeDeck) return;
    const rawDeckId = activeDeck.id;
    const resolvedDeckId = materializedDeckIdMapRef.current[rawDeckId] ?? rawDeckId;
    const resolvedWordId = materializedWordIdMapRef.current[wordId] ?? wordId;
    const list = wordsByDeck[resolvedDeckId] ?? wordsByDeck[rawDeckId] ?? [];
    const target = list.find((w) => w.id === resolvedWordId || w.id === wordId);
    if (!target) return;

    const actualDeckId = wordsByDeck[resolvedDeckId] ? resolvedDeckId : rawDeckId;
    const actualWordId = target.id;
    const nextStats = computeNextMastery(target, isCorrect);
    const now = Date.now();
    const updatedList = list.map((w) =>
      w.id === actualWordId
        ? { ...w, ...nextStats, lastPracticedAtMs: now, updatedAtMs: now }
        : w,
    );
    const nextMastered = updatedList.filter((w) => w.mastery >= 4).length;

    setWordsByDeck((prev) => ({ ...prev, [actualDeckId]: updatedList }));
    if (isCorrect) {
      setCelebratePulse((n) => n + 1);
      setTodayFedCount((prev) => {
        const currentStored = loadTodayCatFeedCount(storageScope);
        const next = Math.max(prev, currentStored) + 1;
        saveTodayCatFeedCount(next, storageScope);
        return next;
      });
      setStreakData((prev) => {
        const afterToday = recordStudyActivityToday(prev);
        const next = recoverPenaltyOnCorrect(afterToday);
        if (next !== prev) saveStreakData(next, storageScope);
        return next;
      });
    }
    setDecks((prev) =>
      prev.map((d) =>
        d.id === actualDeckId
          ? { ...d, masteredCount: nextMastered, updatedAtMs: now }
          : d,
      ),
    );

    if (user) {
      if (isVirtualStarterDeckId(actualDeckId)) {
        const wasAlreadyInFlight = materializingRef.current.has(actualDeckId);
        void ensureCloudDeckMaterialized(user.uid, actualDeckId, updatedList).then((mat) => {
          if (wasAlreadyInFlight) {
            const cloudWordId = mat.wordIdMap[actualWordId] ?? actualWordId;
            void updateCloudWordProgress(mat.deckId, cloudWordId, nextStats);
            void syncCloudDeckCounts(mat.deckId, updatedList.length, nextMastered);
          }
        });
      } else {
        void updateCloudWordProgress(actualDeckId, actualWordId, nextStats);
        if (nextMastered !== activeDeck.masteredCount) {
          void syncCloudDeckCounts(actualDeckId, updatedList.length, nextMastered);
        }
      }
    }
  }

  function handleSessionComplete(params: {
    mode: QuizMode;
    results: QuizAnswerResult[];
    domainsUsed: string[];
    newContextSnippets: string[];
  }) {
    if (!activeDeck) return;
    setSeenContexts((prev) =>
      Array.from(new Set([...prev, ...params.newContextSnippets])).slice(-90),
    );

    const correctAnswers = params.results.filter((r) => r.isCorrect).length;
    const totalQuestions = params.results.length;

    if (user) {
      const deckSnapshotId = activeDeck.id;
      const deckSnapshotTitle = activeDeck.title;
      const resolveDeckId = async () => {
        const mapped = materializedDeckIdMapRef.current[deckSnapshotId];
        if (mapped) return mapped;
        if (isVirtualStarterDeckId(deckSnapshotId)) {
          const mat = await ensureCloudDeckMaterialized(user.uid, deckSnapshotId);
          return mat.deckId;
        }
        return deckSnapshotId;
      };
      void resolveDeckId()
        .then((cloudDeckId) =>
          recordCloudPracticeSession(user.uid, {
            deckId: cloudDeckId,
            deckTitle: deckSnapshotTitle,
            mode: params.mode,
            totalQuestions,
            correctAnswers,
            domainsUsed: params.domainsUsed,
          }),
        )
        .then((record) => {
          setSessions((prev) => [record, ...prev]);
        });
    } else {
      const localRecord: PracticeSessionRecord = {
        id: makeSafeId('sess'),
        ownerId: 'guest',
        deckId: activeDeck.id,
        deckTitle: activeDeck.title,
        mode: params.mode,
        totalQuestions,
        correctAnswers,
        domainsUsed: params.domainsUsed.slice(0, 10),
        createdAtMs: Date.now(),
      };
      setSessions((prev) => [localRecord, ...prev]);
    }
  }

  async function handleUpdateWord(
    wordId: string,
    fields: { term: string; ipa: string; meaning: string; kind: VocabKind; exampleNote: string },
  ) {
    if (!isAdmin) return;
    if (!activeDeck) return;
    const deckId = activeDeck.id;
    const now = Date.now();
    const updatedList = (wordsByDeck[deckId] ?? []).map((w) =>
      w.id === wordId ? { ...w, ...fields, updatedAtMs: now } : w,
    );
    setWordsByDeck((prev) => ({
      ...prev,
      [deckId]: updatedList,
    }));
    if (user) {
      if (isVirtualStarterDeckId(deckId)) {
        const wasInFlight = materializingRef.current.has(deckId);
        const mat = await ensureCloudDeckMaterialized(user.uid, deckId, updatedList);
        if (wasInFlight) {
          const cloudWordId = mat.wordIdMap[wordId] ?? wordId;
          await updateCloudWordContent(mat.deckId, cloudWordId, fields);
        }
      } else {
        await updateCloudWordContent(deckId, wordId, fields);
      }
    }
  }

  async function handleDeleteWord(wordId: string) {
    if (!isAdmin) return;
    if (!activeDeck) return;
    const deckId = activeDeck.id;
    const nextList = (wordsByDeck[deckId] ?? []).filter((w) => w.id !== wordId);
    const nextMastered = nextList.filter((w) => w.mastery >= 4).length;

    setWordsByDeck((prev) => ({ ...prev, [deckId]: nextList }));
    setDecks((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? { ...d, wordCount: nextList.length, masteredCount: nextMastered, updatedAtMs: Date.now() }
          : d,
      ),
    );
    if (user) {
      if (isVirtualStarterDeckId(deckId)) {
        const wasInFlight = materializingRef.current.has(deckId);
        const mat = await ensureCloudDeckMaterialized(user.uid, deckId, nextList);
        if (wasInFlight) {
          const cloudWordId = mat.wordIdMap[wordId] ?? wordId;
          await deleteCloudWord(mat.deckId, cloudWordId, nextList.length, nextMastered);
        }
      } else {
        await deleteCloudWord(deckId, wordId, nextList.length, nextMastered);
      }
    }
  }

  async function handleDeleteDeck(deckId: string) {
    if (!isAdmin) return;
    if (decks.length <= 1) return;
    const remaining = decks.filter((d) => d.id !== deckId);
    setDecks(remaining);
    setWordsByDeck((prev) => {
      const copy = { ...prev };
      delete copy[deckId];
      return copy;
    });
    if (activeDeckId === deckId) {
      setActiveDeckId(remaining[0]?.id ?? null);
    }
    if (user && !isVirtualStarterDeckId(deckId)) {
      await deleteCloudDeck(user.uid, deckId);
    }
  }

  const masteryPct = useMemo(() => {
    if (activeWords.length === 0) return 0;
    const totalPoints = activeWords.reduce(
      (sum, w) => sum + Math.min(5, Math.max(0, w.mastery)),
      0,
    );
    return Math.round((totalPoints / (activeWords.length * 5)) * 100);
  }, [activeWords]);

  // Built-in vocabulary evolution progress (strict guarantee: Level 40 = 100% of all built-in words mastered >= 4/5)
  const { rawGrowthPoints, masteredBuiltinWords } = useMemo(() => {
    let points = 0;
    let mastered = 0;
    const seenBuiltinTitles = new Set<string>();

    for (const d of decks) {
      const meta = getStarterDeckMetaByTitle(d.title);
      if (!meta) continue;
      const normTitle = normalizeDeckTitle(d.title);
      if (seenBuiltinTitles.has(normTitle)) continue;
      seenBuiltinTitles.add(normTitle);

      const loaded = wordsByDeck[d.id];
      if (loaded && loaded.length > 0) {
        const cappedSlice = loaded.slice(0, meta.items.length);
        for (const w of cappedSlice) {
          points += Math.min(4, Math.max(0, w.mastery));
          if (w.mastery >= 4) mastered += 1;
        }
      } else {
        const clampedMastered = Math.min(meta.items.length, Math.max(0, d.masteredCount));
        points += clampedMastered * 4;
        mastered += clampedMastered;
      }
    }

    return { rawGrowthPoints: points, masteredBuiltinWords: mastered };
  }, [decks, wordsByDeck]);

  // Reconcile historical cloud/local activity timestamps into streak state
  useEffect(() => {
    if (isLoggingOutRef.current) return;
    if (activeDataOwnerRef.current !== storageScope) return;
    const timestamps: number[] = [];
    for (const s of sessions) {
      if (s.createdAtMs) timestamps.push(s.createdAtMs);
    }
    for (const list of Object.values(wordsByDeck)) {
      for (const w of list) {
        if (w.correctCount > 0 && w.lastPracticedAtMs) {
          timestamps.push(w.lastPracticedAtMs);
        }
      }
    }
    if (todayFedCount > 0) {
      timestamps.push(Date.now());
    }
    if (timestamps.length === 0) return;

    setStreakData((prev) => {
      const merged = mergeActivityDatesIntoStreak(prev, timestamps);
      if (merged !== prev) saveStreakData(merged, storageScope);
      return merged;
    });
  }, [sessions, wordsByDeck, todayFedCount, storageScope]);

  // Evaluate 2-day hunger demotion rule cleanly whenever data loads or date advances
  useEffect(() => {
    if (isLoggingOutRef.current) return;
    if (activeDataOwnerRef.current !== storageScope) return;
    const { updated, changed } = evaluateStreakAndDemotion(
      streakData,
      rawGrowthPoints,
      masteredBuiltinWords,
      TOTAL_BUILTIN_VOCAB_COUNT,
    );
    if (changed) {
      saveStreakData(updated, storageScope);
      setStreakData(updated);
    }
  }, [streakData, rawGrowthPoints, masteredBuiltinWords, storageScope]);

  const streakSummary = useMemo(
    () =>
      buildStreakSummary(
        streakData,
        rawGrowthPoints,
        masteredBuiltinWords,
        TOTAL_BUILTIN_VOCAB_COUNT,
      ),
    [streakData, rawGrowthPoints, masteredBuiltinWords],
  );

  const growthPoints = streakSummary.effectiveGrowthPoints;
  const currentCatBreed = useMemo(
    () => getCatBreedForLevel(streakSummary.currentLevel),
    [streakSummary.currentLevel],
  );

  function handleDismissDemotion() {
    setStreakData((prev) => {
      if (!prev.demotionNotice) return prev;
      const next: PersistedStreakData = {
        ...prev,
        demotionNotice: { ...prev.demotionNotice, dismissed: true },
      };
      saveStreakData(next, storageScope);
      return next;
    });
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip text-[#E6F7F4] flex flex-col deku-suit-canvas">
      {/* Top Bar: 3 zones on desktop, compact 2-row zero-overflow layout on mobile */}
      <header className="sticky top-0 z-30 bg-[#09221F]/95 backdrop-blur-md border-b-2 border-[#1F5E53] shadow-[0_4px_18px_rgba(0,0,0,0.38)]">
        <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-2 md:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={handleGoHome}
            title="Về trang chủ"
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#F0FDFA] hover:text-[#2DD4BF] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span>LexiContext</span>
            <span className="deku-skew-tag text-[10px] font-mono-data font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#E11D48] text-white shadow-[0_2px_0_#881337]">
              <span>DEKU</span>
            </span>
          </button>

          {/* Zone 2: Desktop inline navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            {(
              [
                ['practice', 'Luyện tập'],
                ['library', 'Bộ từ vựng'],
                ['progress', 'Tiến độ'],
              ] as const
            ).map(([tabKey, label]) => {
              const active = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => switchTab(tabKey)}
                  className={`py-5 border-b-2 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#2DD4BF] text-[#F0FDFA] font-semibold'
                      : 'border-transparent text-[#9AD1C7] opacity-55 hover:opacity-100 hover:text-[#F0FDFA]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install App, Daily Streak, Account Sync & Primary Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton variant="header" />

            {/* Compact Daily Streak Flame Button & Mini Popover */}
            <div className="relative" ref={streakMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  setStreakMenuOpen((v) => !v);
                }}
                aria-expanded={streakMenuOpen}
                title={`Chuỗi giữ lửa: ${streakSummary.data.currentStreak} ngày`}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  streakSummary.status === 'active_today'
                    ? 'bg-orange-500/15 border-orange-400/40 text-orange-400 hover:bg-orange-500/25'
                    : streakSummary.status === 'at_risk'
                    ? 'bg-amber-500/150/15 border-amber-400/35 text-amber-300 hover:bg-amber-500/25'
                    : 'bg-[#0F322D] border-[#23695D] text-[#7DB8AD] hover:bg-[#0A2420] hover:text-[#DCF5F0]'
                }`}
              >
                <Flame
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    streakSummary.status === 'active_today'
                      ? 'text-orange-500 fill-orange-500'
                      : streakSummary.status === 'at_risk'
                      ? 'text-amber-500 animate-pulse'
                      : 'text-[#639F94]'
                  }`}
                />
                <span className="font-mono-data">{streakSummary.data.currentStreak}</span>
              </button>

              {streakMenuOpen && (
                <div className="fixed left-3.5 right-3.5 top-[62px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-72 bg-[#0F322D] border border-[#1E5B50] rounded-2xl shadow-xl p-4 z-50 space-y-3.5 origin-top-right animate-popover-in">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Flame
                        className={`w-5 h-5 ${
                          streakSummary.status === 'active_today'
                            ? 'text-orange-500 fill-orange-500'
                            : streakSummary.status === 'at_risk'
                            ? 'text-amber-500'
                            : 'text-[#639F94]'
                        }`}
                      />
                      <div>
                        <div className="text-sm font-semibold text-[#F0FDFA]">
                          {streakSummary.data.currentStreak} ngày giữ lửa
                        </div>
                        <div className="text-[11px] text-[#7DB8AD]">
                          Kỷ lục: {streakSummary.data.bestStreak} ngày · Cấp {streakSummary.currentLevel}/{TOTAL_CAT_LEVELS} ({currentCatBreed.shortName})
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 7-day mini flame strip */}
                  <div className="grid grid-cols-7 gap-1 pt-2 border-t border-[#184B43]">
                    {streakSummary.recent7Days.map((day) => (
                      <div key={day.dateKey} className="flex flex-col items-center gap-1">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
                            day.active
                              ? 'bg-orange-500/150 border-orange-400 text-white'
                              : day.isToday
                              ? 'bg-[#0A2420] border-dashed border-amber-400 text-amber-500'
                              : 'bg-[#0A2420] border-[#1E5A50] text-[#356C63]'
                          }`}
                        >
                          <Flame className={`w-3.5 h-3.5 ${day.active ? 'fill-white' : ''}`} />
                        </div>
                        <span
                          className={`text-[10px] font-mono-data ${
                            day.isToday ? 'font-semibold text-[#DCF5F0]' : 'text-[#639F94]'
                          }`}
                        >
                          {day.dayLabel}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] text-[#7DB8AD] leading-relaxed pt-1 border-t border-[#184B43]">
                    {streakSummary.status === 'active_today'
                      ? 'Hôm nay bạn đã truyền lửa One For All thành công! Duy trì mỗi ngày để Deku thăng cấp nhanh nhé.'
                      : 'Trả lời đúng ít nhất 1 câu hôm nay để giữ ngọn đuốc One For All. Nếu nghỉ quá 2 ngày không tập luyện, Deku sẽ bị tụt 1 cấp rèn luyện.'}
                  </p>
                </div>
              )}
            </div>

            <div className="relative" ref={accountMenuRef}>
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    aria-expanded={accountMenuOpen}
                    title="Tài khoản đồng bộ đám mây"
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-[#BFE6DF] hover:text-[#F0FDFA] bg-[#0F322D] hover:bg-[#0A2420] border border-[#23695D] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {syncingCloud ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#34D399]" />
                    ) : (
                      <Cloud className="w-4 h-4 text-[#34D399]" />
                    )}
                    <span className="max-w-[110px] truncate hidden sm:inline">
                      {user.displayName || user.email}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#639F94]" />
                  </button>

                  {accountMenuOpen && (
                    <div className="fixed left-3.5 right-3.5 top-[62px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-64 bg-[#0F322D] border border-[#1E5B50] rounded-2xl shadow-xl p-4 z-50 space-y-3 origin-top-right animate-popover-in">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                          <Cloud className="w-3.5 h-3.5" />
                          <span>Đã đồng bộ đám mây</span>
                        </div>
                        <p className="text-sm font-medium text-[#F0FDFA] truncate">
                          {user.displayName || 'Tài khoản Google'}
                        </p>
                        {user.email && (
                          <p className="text-xs text-[#7DB8AD] truncate">{user.email}</p>
                        )}
                      </div>
                      <div className="pt-2.5 border-t border-[#184B43]">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            void handleLogout();
                          }}
                          className="w-full inline-flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[#9AD1C7] hover:text-rose-300 hover:bg-rose-500/15 rounded-lg transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  title="Đăng nhập Google để đồng bộ tiến độ giữa nhiều thiết bị"
                  className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-[#BFE6DF] hover:text-[#F0FDFA] bg-[#0F322D] hover:bg-[#0A2420] border border-[#23695D] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#34D399]" />
                  <span>Đăng nhập</span>
                </button>
              )}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="sm:hidden">Thêm từ</span>
                <span className="hidden sm:inline">Thêm bộ từ</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile 3-tab Navigation Row (zero overflow, well under 15% sticky height) */}
        <nav className="md:hidden grid grid-cols-3 border-t border-[#184B43] bg-[#0C2B27]/95">
          {(
            [
              ['practice', 'Luyện tập'],
              ['library', 'Bộ từ vựng'],
              ['progress', 'Tiến độ'],
            ] as const
          ).map(([tabKey, label]) => {
            const active = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => switchTab(tabKey)}
                className={`h-11 text-xs font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#2DD4BF] text-[#34D399] font-semibold'
                    : 'border-transparent text-[#9AD1C7] opacity-55 active:bg-[#0A2420]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      {authNotice && (
        <div className="max-w-[1200px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4">
          <div className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-medium text-rose-300 hover:text-rose-100 cursor-pointer shrink-0"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Main Two-Zone Workspace */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8">
        <PWAInstallButton variant="mobile-banner" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          {/* Primary Interactive Stage (8 cols) with calm crossfade transition */}
          <div
            className={`lg:col-span-8 min-w-0 transition-all will-change-transform ${
              tabTransitioning
                ? 'opacity-0 translate-y-1.5 duration-150 ease-in pointer-events-none'
                : 'opacity-100 translate-y-0 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
            }`}
          >
            {renderedTab === 'practice' && (
              <QuizStage
                deck={activeDeck}
                words={activeWords}
                seenContexts={seenContexts}
                canManage={isAdmin}
                homeResetSignal={homeResetSignal}
                autoStartWordIds={autoStartWordIds}
                onClearAutoStart={() => setAutoStartWordIds(null)}
                onActiveQuestionChange={setActiveStudyQuestion}
                onRecordAnswer={handleRecordAnswer}
                onSessionComplete={handleSessionComplete}
                onOpenLibrary={() => switchTab('library')}
                onOpenUpload={() => {
                  if (isAdmin) setUploadOpen(true);
                }}
              />
            )}

            {renderedTab === 'library' && (
              <DeckLibraryView
                deck={activeDeck}
                words={activeWords}
                canManage={isAdmin}
                canDeleteDeck={isAdmin && decks.length > 1}
                onStartQuiz={() => switchTab('practice')}
                onOpenUpload={() => {
                  if (isAdmin) setUploadOpen(true);
                }}
                onAddSingleWord={(item) =>
                  activeDeck && isAdmin
                    ? handleAppendToDeck(activeDeck.id, [item])
                    : Promise.resolve()
                }
                onUpdateWord={handleUpdateWord}
                onDeleteWord={handleDeleteWord}
                onDeleteDeck={handleDeleteDeck}
              />
            )}

            {renderedTab === 'progress' && (
              <ProgressView
                decks={decks}
                activeDeck={activeDeck}
                activeWords={activeWords}
                sessions={sessions}
                growthPoints={growthPoints}
                masteredBuiltinWords={masteredBuiltinWords}
                totalBuiltinWords={TOTAL_BUILTIN_VOCAB_COUNT}
                streakSummary={streakSummary}
                onDismissDemotion={handleDismissDemotion}
                onPracticeWeakWords={(ids) => {
                  setAutoStartWordIds(ids);
                  switchTab('practice');
                }}
              />
            )}
          </div>

          {/* Right Control & Deck Rail (4 cols) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Deck Switcher grouped by category */}
            <div className="deku-panel rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <h2 className="text-sm font-semibold text-[#F0FDFA]">Bộ từ vựng của bạn</h2>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setUploadOpen(true)}
                    className="text-xs font-medium text-[#34D399] hover:text-[#2DD4BF] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    + Tải ảnh mới
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {groupedDecks.tranhTaNguoiDecks.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setStarterGroupExpanded((v) => !v)}
                      aria-expanded={starterGroupExpanded}
                      className="w-full flex items-center justify-between gap-2 px-1 py-1 text-left group cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7DB8AD] group-hover:text-[#DCF5F0] transition-colors">
                        {STARTER_CATEGORY_LABEL}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-data text-[11px] text-[#639F94]">
                        {groupedDecks.tranhTaNguoiDecks.length} chủ đề
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            starterGroupExpanded ? 'rotate-0' : '-rotate-90'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className="accordion-panel"
                      data-open={starterGroupExpanded ? 'true' : 'false'}
                      aria-hidden={!starterGroupExpanded}
                    >
                      <div className="accordion-inner">
                        <div className="space-y-1 pt-1.5">
                          {groupedDecks.tranhTaNguoiDecks.map((d) => {
                            const selected = d.id === activeDeck?.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                tabIndex={starterGroupExpanded ? 0 : -1}
                                onClick={() => setActiveDeckId(d.id)}
                                className={`w-full text-left px-3 py-2 rounded-xl transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                                  selected
                                    ? 'bg-[#123E37] text-[#F0FDFA] border border-[#2DD4BF]/30'
                                    : 'hover:bg-[#0A2420] text-[#BFE6DF] opacity-60 hover:opacity-100 border border-transparent'
                                }`}
                              >
                                <span
                                  className={`text-sm truncate ${
                                    selected ? 'font-semibold text-[#34D399]' : 'font-medium'
                                  }`}
                                >
                                  {d.title}
                                </span>
                                <span className="font-mono-data text-xs text-[#7DB8AD] shrink-0">
                                  {d.masteredCount}/{d.wordCount}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {groupedDecks.toeicDecks.length > 0 && (
                  <div
                    className={
                      groupedDecks.tranhTaNguoiDecks.length > 0
                        ? 'pt-3 border-t border-[#184B43]'
                        : ''
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setToeicGroupExpanded((v) => !v)}
                      aria-expanded={toeicGroupExpanded}
                      className="w-full flex items-center justify-between gap-2 px-1 py-1 text-left group cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7DB8AD] group-hover:text-[#DCF5F0] transition-colors">
                        {TOEIC_CATEGORY_LABEL}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-data text-[11px] text-[#639F94]">
                        {groupedDecks.toeicDecks.length} chủ đề
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            toeicGroupExpanded ? 'rotate-0' : '-rotate-90'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className="accordion-panel"
                      data-open={toeicGroupExpanded ? 'true' : 'false'}
                      aria-hidden={!toeicGroupExpanded}
                    >
                      <div className="accordion-inner">
                        <div className="pt-2 space-y-2">
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-[#639F94] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={toeicSearchQuery}
                              onChange={(e) => setToeicSearchQuery(e.target.value)}
                              tabIndex={toeicGroupExpanded ? 0 : -1}
                              placeholder="Tìm chủ đề TOEIC..."
                              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#0A2420]/85 border border-[#1E5B50] rounded-lg text-[#DCF5F0] placeholder:text-[#639F94] focus:outline-none focus:border-[#2DD4BF] focus:bg-[#0F322D] transition-colors"
                            />
                          </div>

                          <div className="space-y-1 max-h-[300px] overflow-y-auto pr-0.5">
                            {filteredToeicDecks.length === 0 ? (
                              <p className="text-xs text-[#639F94] px-2 py-2">
                                Không tìm thấy chủ đề phù hợp.
                              </p>
                            ) : (
                              filteredToeicDecks.map((d) => {
                                const selected = d.id === activeDeck?.id;
                                return (
                                  <button
                                    key={d.id}
                                    type="button"
                                    tabIndex={toeicGroupExpanded ? 0 : -1}
                                    onClick={() => setActiveDeckId(d.id)}
                                    className={`w-full text-left px-3 py-2 rounded-xl transition-all duration-200 flex items-center justify-between gap-2.5 cursor-pointer ${
                                      selected
                                        ? 'bg-[#123E37] text-[#F0FDFA] border border-[#2DD4BF]/30'
                                        : 'hover:bg-[#0A2420] text-[#BFE6DF] opacity-65 hover:opacity-100 border border-transparent'
                                    }`}
                                  >
                                    <span
                                      className={`text-xs sm:text-[13px] truncate ${
                                        selected ? 'font-semibold text-[#34D399]' : 'font-medium'
                                      }`}
                                    >
                                      {d.title}
                                    </span>
                                    <span className="font-mono-data text-[11px] text-[#7DB8AD] shrink-0">
                                      {d.masteredCount}/{d.wordCount}
                                    </span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {groupedDecks.customDecks.length > 0 && (
                  <div
                    className={
                      groupedDecks.tranhTaNguoiDecks.length > 0 ||
                      groupedDecks.toeicDecks.length > 0
                        ? 'pt-3 border-t border-[#184B43]'
                        : ''
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setCustomGroupExpanded((v) => !v)}
                      aria-expanded={customGroupExpanded}
                      className="w-full flex items-center justify-between gap-2 px-1 py-1 text-left group cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7DB8AD] group-hover:text-[#DCF5F0] transition-colors">
                        Bộ từ bạn tự tạo
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-data text-[11px] text-[#639F94]">
                        {groupedDecks.customDecks.length} bộ
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            customGroupExpanded ? 'rotate-0' : '-rotate-90'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className="accordion-panel"
                      data-open={customGroupExpanded ? 'true' : 'false'}
                      aria-hidden={!customGroupExpanded}
                    >
                      <div className="accordion-inner">
                        <div className="space-y-1 pt-1.5">
                          {groupedDecks.customDecks.map((d) => {
                            const selected = d.id === activeDeck?.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                tabIndex={customGroupExpanded ? 0 : -1}
                                onClick={() => setActiveDeckId(d.id)}
                                className={`w-full text-left px-3 py-2 rounded-xl transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                                  selected
                                    ? 'bg-[#123E37] text-[#F0FDFA] border border-[#2DD4BF]/30'
                                    : 'hover:bg-[#0A2420] text-[#BFE6DF] opacity-60 hover:opacity-100 border border-transparent'
                                }`}
                              >
                                <span
                                  className={`text-sm truncate ${
                                    selected ? 'font-semibold text-[#34D399]' : 'font-medium'
                                  }`}
                                >
                                  {d.title}
                                </span>
                                <span className="font-mono-data text-xs text-[#7DB8AD] shrink-0">
                                  {d.masteredCount}/{d.wordCount}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active Deck Mastery & Daily Cat Feeding */}
            {activeDeck && (
              <div className="deku-panel rounded-2xl p-5 space-y-4">
                <CatFeedingCompanion
                  todayFedCount={todayFedCount}
                  celebratePulse={celebratePulse}
                  streakSummary={streakSummary}
                />

                <div className="pt-4 border-t border-[#184B43] space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#F0FDFA]">Mức độ thuộc</h2>
                    <span className="font-mono-data text-xs font-semibold text-[#34D399]">
                      {masteryPct}%
                    </span>
                  </div>

                  <div className="h-2.5 bg-[#071B18] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#059669] to-[#2DD4BF] transition-all duration-300"
                      style={{ width: `${masteryPct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7DB8AD]">
                    <span>
                      Đã thuộc:{' '}
                      <strong className="font-mono-data font-medium text-emerald-300">
                        {masteredInActive}
                      </strong>
                    </span>
                    <span>
                      Đang học:{' '}
                      <strong className="font-mono-data font-medium text-[#34D399]">
                        {learningInActive}
                      </strong>
                    </span>
                    <span>
                      Chưa học:{' '}
                      <strong className="font-mono-data font-medium text-[#BFE6DF]">
                        {notStartedInActive}
                      </strong>
                    </span>
                  </div>

                  <p className="text-[11px] text-[#639F94] leading-relaxed">
                    Mỗi câu đúng tăng 1 bậc (tối đa 5/5). Từ đạt 4/5 trở lên được tính là đã thuộc.
                  </p>
                </div>

                {nextToReview.length > 0 && (
                  <div className="pt-4 border-t border-[#184B43] space-y-2.5">
                    <div className="text-xs font-medium text-[#7DB8AD]">Cần ôn tiếp theo</div>
                    <ul className="space-y-1.5">
                      {nextToReview.map((w) => (
                        <li
                          key={w.id}
                          className="text-xs flex items-baseline justify-between gap-2"
                        >
                          <span className="font-medium text-[#DCF5F0] truncate">{w.term}</span>
                          <span className="font-mono-data text-[#639F94] shrink-0">
                            {w.mastery}/5
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoStartWordIds(nextToReview.map((w) => w.id));
                        switchTab('practice');
                      }}
                      className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#34D399] hover:bg-[#123E37] border border-[#23695D] hover:border-[#2DD4BF]/55 rounded-xl transition-colors cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      Luyện nhanh {nextToReview.length} từ này
                    </button>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* Offline status toast (bottom-left so it never collides with Gemini FAB) */}
      <OfflineIndicator />

      {/* Floating Sticky Gemini AI Context Assistant (bottom-right viewport) */}
      <GeminiTutorCard
        deckTitle={activeDeck?.title ?? 'Từ vựng tiếng Anh'}
        words={activeWords}
        activeQuestion={activeTab === 'practice' ? activeStudyQuestion : null}
      />

      {/* Upload / Extract Vocabulary Modal (Admin only) */}
      {isAdmin && (
        <UploadVocabModal
          open={uploadOpen}
          existingDecks={decks}
          activeDeckId={activeDeck?.id ?? null}
          onClose={() => setUploadOpen(false)}
          onSaveNewDeck={handleSaveNewDeck}
          onAppendToDeck={handleAppendToDeck}
        />
      )}
    </div>
  );
}
