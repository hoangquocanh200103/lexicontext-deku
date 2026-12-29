/**
 * Security Rules Specification & Verification Matrix for Firestore Rules.
 * Covers all 12 Dirty Dozen adversarial payloads defined in security_spec.md.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Deck Create',
    path: '/decks/deck_spoof_1',
    operation: 'create',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userB', title: 'Hijack', description: '', sourceType: 'manual', wordCount: 0, masteredCount: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidDeck: data.ownerId == request.auth.uid',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Deck Create',
    path: '/decks/deck_shadow_2',
    operation: 'create',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA', title: 'Legit', description: '', sourceType: 'manual', wordCount: 0, masteredCount: 0, isAdmin: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'hasOnly exact key allowlist on create',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    path: '/decks/deck_unverified_3',
    operation: 'create',
    auth: { uid: 'userA', email_verified: false },
    payload: { ownerId: 'userA', title: 'Unverified', description: '', sourceType: 'manual', wordCount: 0, masteredCount: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'ID Poisoning',
    path: '/decks/invalid$id!chars',
    operation: 'create',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA', title: 'Bad ID', description: '', sourceType: 'manual', wordCount: 0, masteredCount: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(deckId) enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars',
  },
  {
    id: 5,
    name: 'Client-Spoofed Timestamp',
    path: '/decks/deck_time_5',
    operation: 'create',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA', title: 'Past', description: '', sourceType: 'manual', wordCount: 0, masteredCount: 0, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 6,
    name: 'Orphaned Word Creation',
    path: '/decks/nonexistent_deck/words/word_6',
    operation: 'create',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA', deckId: 'nonexistent_deck', term: 'sign', ipa: '/saɪn/', meaning: 'bảng hiệu', kind: 'word', exampleNote: '', correctCount: 0, wrongCount: 0, streak: 0, mastery: 0 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Master Gate get(/decks/$(deckId)).data.ownerId == request.auth.uid',
  },
  {
    id: 7,
    name: 'Cross-Owner Subcollection Intrusion',
    path: '/decks/userA_deck/words/word_7',
    operation: 'get',
    auth: { uid: 'userB', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'existing().ownerId == request.auth.uid && parentDeckOwner == request.auth.uid',
  },
  {
    id: 8,
    name: 'Immutable Field Mutation',
    path: '/decks/userA_deck/words/word_8',
    operation: 'update',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userB', deckId: 'other_deck' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'affectedKeys().hasOnly(...) excludes ownerId, deckId, createdAt',
  },
  {
    id: 9,
    name: 'Value Poisoning on Whitelisted Update',
    path: '/decks/userA_deck/words/word_9',
    operation: 'update',
    auth: { uid: 'userA', email_verified: true },
    payload: { mastery: 999 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidWord checks data.mastery >= 0 && data.mastery <= 5',
  },
  {
    id: 10,
    name: 'Unbounded Array Abuse',
    path: '/practiceSessions/sess_10',
    operation: 'create',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA', deckId: 'userA_deck', deckTitle: 'Thị giác', mode: 'mixed', totalQuestions: 10, correctAnswers: 8, domainsUsed: Array(25).fill('museum') },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidSession enforces domainsUsed.size() <= 10',
  },
  {
    id: 11,
    name: 'Terminal State Tampering on PracticeSession',
    path: '/practiceSessions/sess_11',
    operation: 'update',
    auth: { uid: 'userA', email_verified: true },
    payload: { correctAnswers: 10 },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'allow update: if false on /practiceSessions/{sessionId}',
  },
  {
    id: 12,
    name: 'Blanket List Query Scraping',
    path: '/decks',
    operation: 'list',
    auth: { uid: 'userB', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list: if isSignedIn() && existing().ownerId == request.auth.uid',
  },
];
