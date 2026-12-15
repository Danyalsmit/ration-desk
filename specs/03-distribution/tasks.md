# Tasks: Distribution Day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16 to R21): Write `tests/03-distribution.test.ts` with one test for every acceptance criterion (R16-a to R21-e, including R16-d, R17-b and R18-e) | Files: `tests/03-distribution.test.ts` | Done when: every criterion has a test named with its ID, and `npm test` shows the new tests failing with "Not built yet"; no code is written in `lib/` or `app/`
- [x] 2 (R16, R17, R18, R19): Build `distribute` refusals for not registered, not eligible, already received this month and not enough stock, using the refusal priority and changing nothing on refusal | Files: `lib/ration-desk.ts` | Done when: R16-b, R16-c, R16-d, R17-a, R17-b and R19-e pass, and no stock, ration or slip number changes on refusal; the R18 refusal branch is in place, and R18-a to R18-e are checked in Task 3 once a first ration can be recorded
- [ ] 3 (R16, R18, R19, R20, R21): Build the `distribute` success path with the `getPackage` package, deduction of all five items and sequential slip numbers | Files: `lib/ration-desk.ts` | Done when: R16-a, R18-a to R18-e, R19-a to R19-e and R20-a to R21-d pass, including exact stock, zero stock after success, low-stock warnings and R-0001/R-0002
- [ ] 4 (R21-e): Save and restore rations and the last slip number in `getData` and `createRationDesk` | Files: `lib/ration-desk.ts` | Done when: R21-e passes and a refresh keeps the ration, the reduced stock and the next slip number
- [ ] 5 (R16, R17, R18, R19, R20, R21): Build `/distribution` with a CNIC box, a date box defaulting to today, a Give ration button, the slip, one refusal reason, the stock table, the low-stock warning and a menu link | Files: `app/distribution/page.tsx`, `app/stocks/page.tsx` | Done when: a successful distribution shows a slip with a masked CNIC, a refusal shows exactly one reason, stock and warnings update, saved data survives a refresh and the page is reachable from the menu
- [ ] 6 (R16 to R21): Run the full checks and finish the feature | Files: `specs/03-distribution/spec.md` | Done when: `npm test` and `npm run build` are both green, and the spec status is Done
