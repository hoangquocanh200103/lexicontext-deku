# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Deck Ownership**: A deck at `/decks/{deckId}` can only be read, created, updated, or deleted by its verified `ownerId == request.auth.uid`.
2. **Word Master Gate**: A word at `/decks/{deckId}/words/{wordId}` cannot exist without an existing parent deck `/decks/{deckId}` owned by `request.auth.uid`. Its `deckId` and `ownerId` fields are immutable and must strictly match the path and authenticated user.
3. **Immutable History**: Completed records in `/practiceSessions/{sessionId}` are strictly append-only (no client updates allowed) and must reference an existing deck owned by the authenticated user.
4. **Temporal Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time` on creation/update; `createdAt` is immutable on update.
5. **Bounded Volumetrics**: Every string has strict `minLength`/`maxLength` bounds; arrays (`domainsUsed`) are bounded to `<= 10` items with element type validation; document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Deck Create**: User A creates `/decks/d1` with `ownerId: "user-B"`.
2. **Shadow Field Injection on Deck Create**: User A creates `/decks/d1` with extra field `isAdmin: true`.
3. **Unverified Email Write**: User A with `email_verified: false` tries to create `/decks/d1`.
4. **ID Poisoning**: User A tries to create `/decks/bad$id..with..invalid..chars` or 200-char ID.
5. **Client-Spoofed Timestamp**: User A creates `/decks/d1` with a past client `createdAt` instead of `request.time`.
6. **Orphaned Word Creation**: User A creates `/decks/nonexistent-deck/words/w1`.
7. **Cross-Owner Subcollection Intrusion**: User B tries to create or read `/decks/userA-deck/words/w1`.
8. **Immutable Field Mutation**: User A updates `/decks/d1/words/w1` trying to change `ownerId` or `deckId` or `createdAt`.
9. **Value Poisoning on Whitelisted Update**: User A updates `/decks/d1/words/w1` setting `mastery: 999` or `term: <500-char string>`.
10. **Unbounded Array Abuse**: User A creates `/practiceSessions/s1` with `domainsUsed` containing 25 strings.
11. **Terminal State Tampering**: User A attempts to `update` an existing `/practiceSessions/s1` to inflate `correctAnswers`.
12. **Blanket List Query Scraping**: User B queries `/decks` or `/practiceSessions` without `where('ownerId', '==', 'user-B')`.
