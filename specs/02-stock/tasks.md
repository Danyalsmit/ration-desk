# Tasks: Stocks

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

## Tests first
- [ ] 1 (R11 to R15): Write `tests/02-stock.test.ts` with one test for every acceptance criterion (R11-a to R15-b, including R11-c) | Files: `tests/02-stock.test.ts` | Done when: every criterion has a test named with its ID, and `npm test` shows the new tests failing with "Not built yet"

## Code
- [ ] 2 (R11-a, setup): Build the five-item stock object starting at 0 and `getStock` | Files: `lib/ration-desk.ts` | Done when: R11-a passes
- [ ] 3 (R11-b): Add `ITEM_UNITS` and show each item's unit with its stock | Files: `lib/ration-desk.ts` | Done when: R11-b passes
- [ ] 4 (R12-a, R12-b): Build `addStock` for a known item and a valid quantity | Files: `lib/ration-desk.ts` | Done when: R12-a and R12-b pass
- [ ] 5 (R12-c to R12-f): Refuse 0, -5, 2.5 and an unknown item with one message and no change | Files: `lib/ration-desk.ts` | Done when: R12-c to R12-f pass
- [ ] 6 (R13): Build the planned `getPackage` from one Small/Large package table, without `distribute` | Files: `lib/ration-desk.ts` | Done when: R13-a to R13-e pass and `distribute` still says "Not built yet"
- [ ] 7 (R14): Build `getLowStockItems` with a threshold of below 10, in `ITEMS` order | Files: `lib/ration-desk.ts` | Done when: R14-a to R14-e pass
- [ ] 8 (R15): Keep every quantity at 0 or more and refuse any negative add | Files: `lib/ration-desk.ts` | Done when: R15-a and R15-b pass
- [ ] 9 (R11-c, saved data): Add `stock` to `getData` and restore valid stock in `createRationDesk` | Files: `lib/ration-desk.ts` | Done when: R11-c passes, invalid stock starts at 0 with families kept, and all Feature 1 tests still pass

## Page
- [ ] 10 (R11, R13, R14): Build the stock page with the five-item table, units, low-stock warning and package table | Files: `app/stocks/page.tsx` | Done when: all five items show with the right unit (even at 0), every item below 10 is named, and the package table matches R13
- [ ] 11 (R12, R15, saved data): Add the add-stock form with one message and localStorage saving | Files: `app/stocks/page.tsx` | Done when: a valid add updates the table, a bad add shows exactly one message and changes nothing, and stock stays after refresh

## Final
- [ ] 12: Run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
