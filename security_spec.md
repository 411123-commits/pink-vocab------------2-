# Pink Vocab Security Specification

## 1. Privacy & Data Invariants
- **Zero-PII Firestore Storage**: No user email, phone number, address, or profile document is stored in Firestore. Only learning records (`quizRecords`, `wrongBank`, `customVocab`) are persisted under `/users/{userId}/...`.
- **Owner Isolation**: A user can only `get`, `list`, `create`, `update`, or `delete` documents under `/users/{userId}` where `userId == request.auth.uid`, `request.auth.token.email_verified == true`, and `incoming().ownerId == request.auth.uid`.
- **Immutable History & Ownership**: `ownerId`, `id`, and `createdAt` cannot be modified after creation. `quizRecords` are append-only (`create`, `get`, `list`, `delete` only—no `update`).
- **Strict Shape & Size Bounds**: Every string, number, map, and list has strict type and upper-bound checks (`<= 200`/`<= 300` chars, bounded arrays, strict `keys().hasAll` and `keys().hasOnly`).
- **Server-Verified Timestamps**: `createdAt` and `updatedAt` MUST equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Must All Be Denied)
1. Unauthenticated `get`/`list`/`create` on `/users/u1/quizRecords/r1`.
2. Cross-user `get` or `list` by `u2` on `/users/u1/quizRecords`.
3. Identity spoofing: `u1` creating `/users/u1/quizRecords/r1` with `ownerId: "u2"`.
4. Unverified email (`email_verified: false`) writing to `/users/u1/wrongBank/w1`.
5. Shadow field injection: `u1` writing extra ghost key `isAdmin: true` on `quizRecords` or `wrongBank`.
6. Oversized document ID poisoning (`1500`-char ID or invalid characters like `../foo`).
7. Oversized string poisoning (`english` > 200 chars or `chinese` > 300 chars).
8. Client-forged timestamp (`createdAt` or `updatedAt` != `request.time`).
9. Type mismatch poisoning (`accuracy: "100"` string instead of number, or `accuracy: 150` out of 0..100).
10. Unbounded array poisoning (`wrongItems` with > 200 items).
11. `ownerId` mutation on `wrongBank` or `customVocab` update.
12. Unauthorized collection access outside `/users/{userId}/{quizRecords,wrongBank,customVocab}` (blocked by global catch-all deny).
