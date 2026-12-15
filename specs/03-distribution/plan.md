# Plan: Distribution Day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Keep every rule in `lib/ration-desk.ts`. `distribute` finds the family, checks the four refusals in the spec's order, checks every package item, then deducts stock and records the ration in one step.
- Reuse `getPackage(members)` for the package size and quantities. Do not build a second package table.
- Saved data adds a `rations` list and `lastSlip`. A ration is added only on success; a refusal adds no record, changes no stock and does not use a slip number.
- Write 25 tests in `tests/03-distribution.test.ts` before code: one test for every criterion from R16-a to R21-e.
- The page at `app/distribution/page.tsx` calls `lib/` only. The slip is built from the `distribute` result, `getFamily`, `maskCnic` and `getPackage`; the page uses the same saved-data key as Families and Stock.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `tests/03-distribution.test.ts` | new | one test for every acceptance criterion from R16-a to R21-e |
| `lib/ration-desk.ts` | changed | `distribute`, refusal checks, stock deduction, slip numbers, `rations` and `lastSlip` in `getData`, and their restore guard |
| `app/distribution/page.tsx` | new | CNIC and date form, Give ration button, slip, refusal reason, stock table, low-stock warning and menu |
| `app/stocks/page.tsx` | changed | adds a Distribution link so the page is reachable |
| `specs/03-distribution/spec.md` | changed | status set to Done in Task 6 |

## 3. Data
Saved data keeps the first two features and adds rations:

| Saved field | Example | Meaning |
|---|---|---|
| `families` | same shape as Feature 1 | registered families, unchanged |
| `stock` | same shape as Feature 2 | current stock, unchanged |
| `rations[].cnic` | 42101-1111111-1 | the family that received ration |
| `rations[].date` | 2026-12-15 | the date submitted for the distribution |
| `rations[].slip` | R-0001 | the slip number issued |
| `rations[].size` | small | the package size at that distribution |
| `rations[].package.flour` | 10 | flour given |
| `rations[].package.rice` | 5 | rice given |
| `rations[].package.sugar` | 2 | sugar given |
| `rations[].package.oil` | 2 | oil given |
| `rations[].package.daal` | 2 | daal given |
| `lastSlip` | 1 | highest slip number issued, 0 when none |

- Rations are kept in the order they were given.
- A refused attempt adds no ration and does not change `lastSlip`.
- `getData` returns `{ families, stock, rations, lastSlip }`.
- A saved rations list and `lastSlip` are restored only when every ration is valid and `lastSlip` is a whole number of 0 or more. Otherwise both start empty/0; families and stock restore independently.
- On restore, `lastSlip` is never lower than the highest slip in the restored rations, so a used number cannot repeat.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute` | CNIC and date | ok with `slip` and the five package quantities, or one refusal message | R16 to R21 |
| `getData` | nothing | `families`, `stock`, `rations` and `lastSlip` | R21-e |
| `createRationDesk` | saved data | a desk with families, stock, rations and `lastSlip` restored | R21-e |
| `getPackage` | members | package size and quantities; reused, not changed | R19 |
| `getFamily` | CNIC | family name and area for the slip | R21-d |
| `maskCnic` | CNIC | masked CNIC for the slip | R21-d |
| `getLowStockItems` | nothing | items below 10 after the deduction | R20 |
| `formatSlip` (private) | slip number | `R-0001`, `R-0002`, … | R21 |
| `monthOf` (private) | date string | the first seven characters, `YYYY-MM` | R18 |
| `hasRationThisMonth` (private) | rations, CNIC and date | true only when that CNIC has a ration in the same year and month | R18 |
| `isValidRations` (private) | saved rations | true only when every ration record is valid | R21-e |

- Refusal order, all before any change: not registered, then not eligible, then already received this month, then not enough stock.
- The stock check covers all five items before deducting any. Exact equality is enough; only a shortage refuses.
- Success: add 1 to `lastSlip`, format it, deduct all five items, add the ration record, then return the slip and package.
- The existing contract names, inputs and outputs stay unchanged. `getData` gains two saved fields; `distribute` keeps `{ slip, package }`.
- **R21-d without a browser test:** the node tests build the slip data from `distribute` (`slip`, `package`), `getFamily` (name, area), `maskCnic`, the submitted date and `getPackage(members).size`. The page rendering itself is checked by hand in Task 5.

## 5. Screens
- `/distribution` has a CNIC box, a date box that defaults to today, and a Give ration button.
- On success it shows a slip with slip number, family name, masked CNIC, area, date, package size and all five quantities. The full CNIC is never rendered.
- On failure it shows exactly one refusal reason and no slip.
- The page shows the five-item stock table with units and the low-stock warning, and updates both after a successful distribution.
- The distribution page has a small menu linking to Families and Stock. The Stock page gets a Distribution link.
- The page starts from saved data and saves `getData()` after each successful distribution, so stock, rations and the next slip survive a refresh.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: an eligible family with enough stock gets ration | R16-a | `tests/03-distribution.test.ts` |
| R16-b: a Review family is refused as not eligible and stock is unchanged | R16-b | `tests/03-distribution.test.ts` |
| R16-c: a Not Eligible family is refused and stock is unchanged | R16-c | `tests/03-distribution.test.ts` |
| R16-d: a Review family with zero stock is refused as not eligible first | R16-d | `tests/03-distribution.test.ts` |
| R17-a: an unregistered CNIC is refused as not registered and stock is unchanged | R17-a | `tests/03-distribution.test.ts` |
| R17-b: an unregistered CNIC with zero stock is refused as not registered first | R17-b | `tests/03-distribution.test.ts` |
| R18-a: a second ration in the same month is refused and stock is unchanged | R18-a | `tests/03-distribution.test.ts` |
| R18-b: 31 January then 1 February succeeds | R18-b | `tests/03-distribution.test.ts` |
| R18-c: 31 December then 1 January succeeds | R18-c | `tests/03-distribution.test.ts` |
| R18-d: 15 January 2026 then 15 January 2027 succeeds | R18-d | `tests/03-distribution.test.ts` |
| R18-e: an already-received family with zero stock is refused as already received first | R18-e | `tests/03-distribution.test.ts` |
| R19-a: 4 members get the Small package | R19-a | `tests/03-distribution.test.ts` |
| R19-b: 5 members get the Large package | R19-b | `tests/03-distribution.test.ts` |
| R19-c: exact Small stock is enough and becomes 0 | R19-c | `tests/03-distribution.test.ts` |
| R19-d: exact Large stock is enough and becomes 0 | R19-d | `tests/03-distribution.test.ts` |
| R19-e: one item short refuses and changes nothing | R19-e | `tests/03-distribution.test.ts` |
| R20-a: Small package leaves 40/45/48/48/48 | R20-a | `tests/03-distribution.test.ts` |
| R20-b: Large package leaves 30/40/46/46/46 | R20-b | `tests/03-distribution.test.ts` |
| R20-c: flour 19 becomes 9 and warns | R20-c | `tests/03-distribution.test.ts` |
| R20-d: flour 20 becomes 10 and does not warn | R20-d | `tests/03-distribution.test.ts` |
| R21-a: the first success gets R-0001 | R21-a | `tests/03-distribution.test.ts` |
| R21-b: the second success gets R-0002 | R21-b | `tests/03-distribution.test.ts` |
| R21-c: a refused first attempt does not use a slip; the next success is R-0001 | R21-c | `tests/03-distribution.test.ts` |
| R21-d: the slip data has number, name, masked CNIC, area, date, size and five quantities | R21-d | `tests/03-distribution.test.ts` |
| R21-e: after refresh the same family is refused, stock stays reduced and the next slip is R-0002 | R21-e | `tests/03-distribution.test.ts` |

## 7. Risks
- The refusal order can drift. Keep one ordered block in `distribute`; R16-d, R17-b and R18-e catch it.
- Comparing dates by days or a 30-day window breaks R18-d. Compare only the year and month.
- Deducting items inside the stock check can leave a partial deduction. Check every item first; R19-e catches it.
- A refusal can still advance the slip. Increase `lastSlip` only after every check passes; R21-c catches it.
- R21-d is a screen criterion but the tests are node-only. The test covers the slip data; the actual page must be checked by hand in Task 5.
- The full CNIC can leak into the slip. Build it only with `maskCnic`; check by hand on the page.
- Today's date can differ between server and client and cause a hydration warning. Set the default date in an effect.
- Saved rations or `lastSlip` can be corrupt. The restore guard resets both together and keeps families and stock; R21-e covers the valid case.
- R18-a and R18-e need one successful ration before they can be refused, so they only go green in Task 3 after the success path exists.
