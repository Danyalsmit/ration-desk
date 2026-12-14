# Tasks: Families

- Plan: specs/01-families/plan.md

> Write tests before code. Tick [x] only when the check passes.

## Tests first
- [x] 1 (R1 to R10, saved data): Write `tests/01-families.test.ts` with one test for every acceptance criterion (R1-a to R10-b, including R8-k) and the saved-data test | Files: `tests/01-families.test.ts` | Done when: every criterion has a test named with its ID, and `npm test` shows the new tests failing with "Not built yet"

## Code
- [x] 2 (setup): Build `createRationDesk` and `getData` with an empty list | Files: `lib/ration-desk.ts` | Done when: a desk starts with no families and `getData` returns the empty data
- [x] 3 (R1): Build the name rule with trimming | Files: `lib/ration-desk.ts` | Done when: R1-a to R1-d pass
- [x] 4 (R2): Build the CNIC format check | Files: `lib/ration-desk.ts` | Done when: R2-a to R2-e pass
- [x] 5 (R3): Build the phone check | Files: `lib/ration-desk.ts` | Done when: R3-a to R3-d pass
- [x] 6 (R4): Build the area check inside `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R4-a and R4-b pass
- [x] 7 (R5): Build the whole-number members check inside `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R5-a to R5-e pass
- [x] 8 (R6): Build the whole-number income check from 0 to 40,000 inside `registerFamily` | Files: `lib/ration-desk.ts` | Done when: R6-a to R6-e pass
- [x] 9 (R7): Build the duplicate check and `getFamily` with the same CNIC comparison | Files: `lib/ration-desk.ts` | Done when: R7-a passes
- [x] 10 (R8): Build round-half-up and the status rule, and save review families | Files: `lib/ration-desk.ts` | Done when: R8-a to R8-k pass and the code status is `not_eligible`
- [x] 11 (R9-a): Build `maskCnic` | Files: `lib/ration-desk.ts` | Done when: R9-a passes
- [ ] 12 (R9-b): Build `getFamilyList` with masked CNICs | Files: `lib/ration-desk.ts` | Done when: R9-b passes
- [ ] 13 (R10): Make every refusal return exactly one message and save nothing | Files: `lib/ration-desk.ts` | Done when: R10-a and R10-b pass
- [ ] 14 (saved data): Build the `createRationDesk` saved-data guard | Files: `lib/ration-desk.ts` | Done when: invalid saved data starts empty and does not crash

## Page
- [ ] 15 (R1 to R8, R10): Build the register form with one message and localStorage saving | Files: `app/families/page.tsx` | Done when: a valid family saves and shows its status; a bad field shows one message and saves nothing; data stays after refresh
- [ ] 16 (R8-j, R9-b): Build the family list with masked CNIC and status, plus a small menu | Files: `app/families/page.tsx` | Done when: families appear in order with masked CNIC and status; an empty list shows a short message

## Final
- [ ] 17: Run `npm test` and `npm run build` | Done when: both are green