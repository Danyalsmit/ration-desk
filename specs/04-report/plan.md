# Plan: Monthly Report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Keep the report rule in `getMonthlyReport(month)` in `lib/ration-desk.ts`. No new saved data and no change to existing contract names, inputs or outputs.
- Filter the saved `rations` to the chosen month, then count families, add each area from the family record and add the stored package quantities to stock used.
- Build `notServed` by walking `families` in registration order and keeping every eligible family with no ration in that month.
- Add one small additive helper, `monthlyReportCsv(month, report, families)`, so the CSV format and quoting are testable in `lib/`; the page only calls it.
- `MonthlyReport.notServed` stays a list of full CNICs as the existing contract says. The page and CSV turn each CNIC into a name and a masked CNIC; the full CNIC is never rendered.
- Write 24 tests in `tests/04-report.test.ts`: one for every criterion R22-a to R26-d plus one for the comma-name edge case.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `tests/04-report.test.ts` | new | one test for every criterion R22-a to R26-d plus the comma-name edge case |
| `lib/ration-desk.ts` | changed | implements `getMonthlyReport` and adds `monthlyReportCsv`; no existing name, input or output changes |
| `app/report/page.tsx` | new | month picker, report tables, not-served list, Download CSV button and menu |
| `app/families/page.tsx` | changed | adds a Report link to the menu |
| `app/stocks/page.tsx` | changed | adds a Report link to the menu |
| `app/distribution/page.tsx` | changed | adds a Report link to the menu |
| `specs/04-report/spec.md` | changed | status set to Done in Task 6 |

## 3. Data
No new saved fields. `getData()` already saves `families`, `stock`, `rations` and `lastSlip`; the report is computed from `families` and `rations`.

The existing contract output:

```ts
{
  familiesServed: 2,
  byArea: { "Naya Nazimabad": 0, Orangi: 2, Korangi: 0, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42101-3333333-3", "42101-4444444-4"], // full CNICs, registration order
}
```

The CSV for the same month:

```
Report,Month,2026-12
Summary,Families served,2
Area,Naya Nazimabad,0
Area,Orangi,2
Area,Korangi,0
Area,Lyari,0
Area,Malir,0
Stock used,flour kg,30
Stock used,rice kg,15
Stock used,sugar kg,6
Stock used,oil litres,6
Stock used,daal kg,6
Not served,Imran Shah,42101-*******-3
Not served,Salma Bibi,42101-*******-4
```

- `notServed` keeps full CNICs because that is the existing `MonthlyReport` contract. The page and CSV are the only places that turn them into name plus masked CNIC.
- `notServed` follows the `families` array, which is registration order.
- `families` has no registration date, so every month uses the families as they are today. A family registered after the chosen month is still listed for that earlier month, which is the answer proposed in the spec's section 7.
- All five areas and all five items are always present, even when 0.
- The report does not store anything new. A refresh rebuilds it from the same saved data.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport` | month like `2026-12` | `MonthlyReport` | R22–R25 |
| `monthlyReportCsv` (new) | month, report, not-served families | CSV text | R26 |
| `monthOf` (private, reuse) | date like `2026-12-15` | `2026-12` | R22 |
| `maskCnic` (reuse) | full CNIC | masked CNIC | R25-f, R26-c |
| `getFamily` (reuse) | CNIC | the family name and area | R22–R26 |
| `createRationDesk` (reuse) | saved data | a desk with families, stock and rations restored | R22-e |

- `getMonthlyReport`:
  1. Start `byArea` with all five areas at 0 and `stockUsed` with all five items at 0.
  2. Keep only rations where `monthOf(ration.date) === month`.
  3. `familiesServed` is the number of those rations. `distribute` already allows only one ration per family per month, so this equals families served.
  4. For each ration, find the family and add 1 to its area; add the ration's stored `package` quantities to `stockUsed`.
  5. Build a set of CNICs with a ration in the month. Walk `families` in order and add the CNIC of every `eligible` family not in that set to `notServed`.
- `monthlyReportCsv`:
  - `families` is the list of not-served family records `{ cnic, name }`; the page builds it with `getFamily`.
  - Row order: Report, Summary, five areas, five items, then one row per not-served family.
  - Area order: `AREAS` (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`).
  - Item order: `ITEMS` (`flour`, `rice`, `sugar`, `oil`, `daal`), with `ITEM_UNITS`.
  - Each not-served row uses `maskCnic(cnic)` and the family name from the supplied families.
  - Every field is escaped in the standard way: wrap in double quotes when it contains a comma, double quote or line break, and double any inner double quote.
  - Rows are joined with `\r\n`; there is no header row and no trailing newline.
- No existing contract name, input or output changes. `monthlyReportCsv` is a new additive helper, not a replacement for `getMonthlyReport`.
- **R25-f and the page:** R25-f is a screen criterion. The node test builds the shown row with `getFamily` and `maskCnic`; the actual page is checked by hand in Task 4.

## 5. Screens
- `/report` has a month box (`type="month"`) that defaults to the current month, set in an effect like the date on `/distribution`.
- The page shows:
  - families served;
  - a five-row area table;
  - a five-row stock-used table with units;
  - a not-served table with name and masked CNIC, or a short "every eligible family got ration" message when it is empty.
- A **Download CSV** button builds the file from the current report with `monthlyReportCsv` and downloads it with a temporary Blob link.
- The page reads the same `ration-desk-data` key as Families, Stock and Distribution, so a refresh shows the same numbers.
- The Families, Stock and Distribution menus get a Report link so the page is reachable.
- The full CNIC is never rendered. Every CNIC on the page and in the CSV goes through `maskCnic`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: a month with no rations has 0 families served | R22-a | `tests/04-report.test.ts` |
| R22-b: two families served in 2026-12 count 2 | R22-b | `tests/04-report.test.ts` |
| R22-c: 30 November and 1 December count only 1 in 2026-12 | R22-c | `tests/04-report.test.ts` |
| R22-d: 31 December and 1 January count only 1 in 2026-12 | R22-d | `tests/04-report.test.ts` |
| R22-e: after reopening saved data the 2026-12 count is still 2 | R22-e | `tests/04-report.test.ts` |
| R22-f: a refused second attempt counts the family once | R22-f | `tests/04-report.test.ts` |
| R23-a: a month with no rations shows all five areas at 0 | R23-a | `tests/04-report.test.ts` |
| R23-b: two Orangi and one Lyari show 2, 1 and three 0s | R23-b | `tests/04-report.test.ts` |
| R23-c: a Malir ration in 2026-11 leaves Malir at 0 for 2026-12 | R23-c | `tests/04-report.test.ts` |
| R24-a: a month with no rations shows all five items at 0 | R24-a | `tests/04-report.test.ts` |
| R24-b: one Small and one Large use 30/15/6/6/6 | R24-b | `tests/04-report.test.ts` |
| R24-c: a Small ration in 2026-11 leaves all 2026-12 items at 0 | R24-c | `tests/04-report.test.ts` |
| R24-d: a refused no-stock attempt adds nothing | R24-d | `tests/04-report.test.ts` |
| R25-a: three eligible, one served lists the other two with name and masked CNIC in registration order | R25-a | `tests/04-report.test.ts` |
| R25-b: review and not-eligible families are never listed | R25-b | `tests/04-report.test.ts` |
| R25-c: when all eligible families are served the list is empty | R25-c | `tests/04-report.test.ts` |
| R25-d: with no families the list is empty | R25-d | `tests/04-report.test.ts` |
| R25-e: an eligible family served in 2026-11 is listed for 2026-12 | R25-e | `tests/04-report.test.ts` |
| R25-f: a listed CNIC is shown as 42101-*******-1 | R25-f | `tests/04-report.test.ts` |
| R26-a: the CSV matches the screen numbers for one Small Orangi ration | R26-a | `tests/04-report.test.ts` |
| R26-b: the first CSV row is Report, Month, 2026-12 | R26-b | `tests/04-report.test.ts` |
| R26-c: the CSV has the masked CNIC and not the full one | R26-c | `tests/04-report.test.ts` |
| R26-d: an empty month's CSV has all five areas and five items at 0 | R26-d | `tests/04-report.test.ts` |
| R26 edge: a name with a comma is quoted as one field | spec edge case | `tests/04-report.test.ts` |

## 7. Risks
- `notServed` holds full CNICs. If the page or CSV prints the raw value, a full CNIC leaks. Build display rows only with `getFamily` and `maskCnic`; R25-f and R26-c catch the CSV and test-row cases, and Task 4 checks the page by hand.
- The report could count a refusal. Only the saved `rations` list is evidence; refusals never add a record. R22-f and R24-d catch this.
- Month comparison by date parts can drift at month boundaries. Compare only `monthOf(date)`; R22-c and R22-d catch it.
- An area or item can be missing when its count is 0. Start every area and item at 0; R23-a, R24-a and R26-d catch it.
- `notServed` can come out in the wrong order. Walk the `families` array, not a map or the rations list; R25-a catches it.
- CSV with a comma name can break into extra columns. Use the quoting helper for every field; the comma test catches it.
- CSV rows can drift from the screen. Both the screen and the helper build from the same `MonthlyReport`; R26-a catches it.
- A saved ration can point to a family that is not in the saved families list, for example if the families part was corrupt. The report still counts that ration in `familiesServed` and `stockUsed` but cannot place it in an area. The spec does not cover corrupt saved data.
- The current month default can differ between server and client. Set it in an effect, as `/distribution` does, to avoid a hydration warning.
- The spec's section 7 still says "To confirm" for the post-month rule. This plan follows the proposed answer (today's families), which is the only one the data model supports. If that is wrong, fix the spec before Task 2.
