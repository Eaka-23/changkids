# Security Specification: CHANGKID — ช่างคิด

## 1. Data Invariants
1. **Identity Ownership**: Every `users/{userId}` profile document must have `uid == userId == request.auth.uid`. No user can read, list, or modify another user's profile.
2. **Reference Visibility & Ownership**: A `references/{refId}` document can only be created or modified by its authenticated, email-verified `ownerId`. Only `visibility == 'public'` references or documents owned by `request.auth.uid` can be read or listed.
3. **Show Project Integrity**: A `projects/{projectId}` document belongs to `ownerId == request.auth.uid`. Only the owner or the designated `reviewerEmail` (when `request.auth.token.email_verified == true`) may read or list the project.
4. **Human Approval Terminal Locking**: Once a `ShowProject` reaches `approvalStatus == 'approved'`, no further updates are permitted on that document (immutable approved Creative Show record).
5. **Temporal Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on every write.
6. **Size & Type Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all string fields have strict `.size()` bounds, and all arrays are bounded (`<= 8` to `<= 24` items) to prevent Denial of Wallet attacks.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read/Write**: Anonymous client attempts to read `/projects/proj_1` or create `/references/ref_1`. -> `PERMISSION_DENIED`
2. **UID Spoofing on Profile Create**: User A writes `/users/userB` with `uid: "userB"`. -> `PERMISSION_DENIED`
3. **Owner Hijack on Reference Create**: User A creates `/references/ref_1` with `ownerId: "userB"`. -> `PERMISSION_DENIED`
4. **Ghost Field Injection (Shadow Update)**: User A updates `/references/ref_1` adding `isOfficialCurated: true`. -> `PERMISSION_DENIED`
5. **Private Reference Scraping via List**: User B runs `getDocs(collection(db, 'references'))` without filtering out User A's `private` documents. -> `PERMISSION_DENIED`
6. **Email Spoofing on Reviewer Approval**: Unverified account (`email_verified == false`) matching `reviewerEmail` attempts to approve `/projects/proj_1`. -> `PERMISSION_DENIED`
7. **Post-Approval Mutation**: Owner attempts to edit `showDesignStage` on a project where `approvalStatus == 'approved'`. -> `PERMISSION_DENIED`
8. **Reviewer Overreach**: Designated `reviewerEmail` attempts to overwrite `title` or `ownerId` instead of only approval fields (`approvalStatus`, `approvalNotes`, `approvedBy`, `updatedAt`). -> `PERMISSION_DENIED`
9. **ID Poisoning**: User attempts to create `/projects/` with a 500-character invalid ID containing `/$#`. -> `PERMISSION_DENIED`
10. **Timestamp Backdating**: User creates `/projects/proj_1` with a forged past `createdAt` timestamp instead of `serverTimestamp()`. -> `PERMISSION_DENIED`
11. **Oversized String Exhaustion**: User submits a 100KB `moodNotes` string on a reference. -> `PERMISSION_DENIED`
12. **Unbounded Array Injection**: User submits 50 tags in `strengths` on `/users/{uid}`. -> `PERMISSION_DENIED`
