# Security Specification - Workout Session

## Data Invariants
1. A user can only access their own profile.
2. A user can only access routines and exercises they created.
3. A user can only access their own workout logs.
4. Timestamps (createdAt, updatedAt) must be server-generated.
5. IDs must be valid strings.

## The Dirty Dozen Payloads (Rejection Targets)
1. **Identity Spoofing**: Creating a routine with `ownerId` of another user.
2. **Access Escalation**: Reading `users/{targetId}` where targetId != currentAuth.uid.
3. **Shadow Update**: Updating an exercise with a hidden `isAdmin: true` field.
4. **Invalid Type**: Updating `weight` with a string instead of a number.
5. **Boundary Breach**: Setting `sets` to -1 or 1000.
6. **Immutable Tampering**: Changing `createdAt` on an existing log.
7. **Resource Poisoning**: Using a 2KB string as a document ID.
8. **Orphaned Writes**: Creating an exercise without a parent routine.
9. **Query Scraping**: Listing ALL logs without a where clause (if rules allowed blanket reads).
10. **State Shortcutting**: Marking a workout as completed without going through steps (if state machine was enforced).
11. **PII Leak**: Accessing another user's email if stored in the profile.
12. **Denial of Wallet**: Flooding a collection with documents containing 1MB strings in every field.

## Secure Rules Plan
- `isValidUserProfile`
- `isValidRoutine`
- `isValidExercise`
- `isValidLog`
- Default deny everything.
- Allow read/write for owner only.
