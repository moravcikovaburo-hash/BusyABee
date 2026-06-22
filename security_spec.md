# Security Specification - BusyBee Production Backend

This file documents the security specification and test cases designed to prevent unauthorized access or privilege escalation within the BusyBee production environment.

## 1. Data Invariants
- **Identity Integrity**: A user can only write/modify their own user profile document (`/users/{userId}`). No user can set their own role/claims (e.g., administrator privileges) or modify other users' attributes.
- **Task Ownership**: A task (`/tasks/{taskId}`) can only be created by an authenticated user whose ID matches `creatorId`. It can only be updated or deleted by the task's creator. Assigned status or bids must restrict specific action scopes.
- **Review Security**: A review (`/reviews/{reviewId}`) must have are valid structures, and its author must match the authenticated user's ID.
- **Isolated Communications**: Chat messages can only be read and written by users who are explicit participants in that specific chat thread (`/chats/{threadId}`).
- **Data Protection (PII)**: Private PII (e.g., email) is protected under the rules and restricted from public query collection.
- **Support & Moderation**: Any authenticated user can submit support requests or nahlásenia (abuse reports), but cannot read or edit existing reports submitted by others.

## 2. The "Dirty Dozen" Payloads
These payloads attempt to break authorization laws and must be rejected (`PERMISSION_DENIED`):

1. **Self-Appointed Rating Spoof**: User attempts to update their own `rating` or `reviewCount` parameter directly on `/users/{uid}` without going through the secure review collection logic.
2. **Impostor Task Creation**: Authenticated user `user_A` attempts to insert a task listing on `/tasks/task_123` with `creatorId: 'user_B'`.
3. **Ghost Task Modification**: Authenticated user `user_A` attempts to modify the details or title of a task belonging to `user_B`.
4. **Hijacked Chat Messages**: Authenticated user `user_C` tries to read messages in `/chats/thread_A_B/messages/` where they are not in `participantIds`.
5. **Malicious Review Forgery**: User writes a review on `/reviews/new_rev` with `authorId: 'other_user'`.
6. **Self-Assigned Hive Multiplier**: User directly increments the `currentBees` in a city's hive without a verified signup record.
7. **Bypassing Attachment Policy**: User tries to send general file objects without validated sizes or types.
8. **Malicious Support Tampering**: User attempts to update another citizen's support ticket status to "Resolved".
9. **Spamming Arbitrary Entities**: User attempts to write fields with values greater than size boundaries (e.g. 1MB description).
10. **Shadow Profile Insertion**: Unauthenticated visitor attempts to register a profile path on `/users/{any_id}`.
11. **Spoofed Email Claims**: Unverified email address trying to claim administrative coordinates.
12. **Tampering with ID Poisoning**: Storing giant keys with special query breakers as Document ID variables.

## 3. Conceptual Security Test Runner
```typescript
// firestore.rules.test.ts concept
import { assertFails, assertSucceeds, initializeTestApp } from '@firebase/rules-unit-testing';

// All Twelve test suites assert that any of the Dirty Dozen result in assertions throwing.
```
