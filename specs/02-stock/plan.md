# Plan: Stocks

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Keep every stock rule in `lib/ration-desk.ts`. Each desk keeps its own stock object with all five items, starting at 0, next to its families.
- `addStock` checks the item name, the quantity and the current stock, then adds once. `getStock` returns a copy of the five quantities and `getLowStockItems` reads the same data.
- Build one package table (Small and Large) and read it through a planned `getPackage` export, so R13 is tested in this feature without building `distribute`. Feature 3 will call the same function inside `distribute`.
- Write one test per acceptance criterion in `tests/02-stock.test.ts` before building the matching rule.
- The page at `app/stocks/page.tsx` shows the stock table with units, the add form, one message on failure, the low-stock warning and the package table. It saves `getData()` after each successful add and starts the desk with the saved data.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | stock data, `addStock`, `getStock`, `getLowStockItems`, `getData` with stock, and the planned `getPackage` and `ITEM_UNITS` exports |
| `tests/02-stock.test.ts` | new | one test for every acceptance criterion from R11-a to R15-b, including R11-c |
| `app/stocks/page.tsx` | new | stock table with units, add form, one message, low-stock warning and package table |

## 3. Data
The saved object keeps the families list from Feature 1 and adds one stock object with all five items:

| Saved field | Example | Meaning |
|---|---|---|
| `families` | same shape as Feature 1 | the registered families, unchanged |
| `stock.flour` | 25 | flour in kg |
| `stock.rice` | 0 | rice in kg |
| `stock.sugar` | 10 | sugar in kg |
| `stock.oil` | 4 | oil in litres |
| `stock.daal` | 12 | daal in kg |

- Every desk starts with `{ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }` (R11).
- `getData` returns `{ families, stock }`; the page saves it and `createRationDesk` takes it back.
- A saved stock is restored only when it is an object with all five items as whole numbers of 0 or more. Otherwise stock starts at 0 and the families still restore.
- A bad families list still starts families empty, and a valid stock still restores. The two guards are independent.
- `ITEM_UNITS` holds the unit per item: flour, rice, sugar and daal use `kg`; oil uses `litres`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock` | item name and quantity | ok, or one error message; adds to that item only | R12, R15 |
| `getStock` | nothing | the five items with their current quantities (no units) | R11-a, R12-a, R12-b, R15 |
| `getLowStockItems` | nothing | item names below 10, in `ITEMS` order | R14 |
| `getData` | nothing | saved data with `families` and `stock` | setup, saved data |
| `getPackage` | members | package size (`small` or `large`) and the five package quantities; no stock change | R13 |
| `ITEM_UNITS` | nothing (constant) | unit for each item: `kg` or `litres` | R11-b |
| `PACKAGES` (private constant) | the Small and Large sizes | package size and five quantities | R13 |
| `isStockItem` (private) | item name | true only for the five items | R12-f |
| `isValidQuantity` (private) | quantity | true only for a whole number above 0 | R12-c, R12-d, R12-e |
| `isValidStock` (private) | saved stock | true only when all five items are whole numbers of 0 or more | saved data |

- The existing contract keeps every name, input and output. `getPackage` and `ITEM_UNITS` are standalone exports like `maskCnic`; the `RationDesk` type is not changed. They are planned here before they are built, the same way `getFamilyList` was planned for Feature 1.
- `addStock` checks the item and quantity before changing anything, so a refused add leaves all five quantities unchanged.
- `getStock` returns a copy, so a page cannot change the desk's stock by editing the result.
- `getLowStockItems` uses the `ITEMS` order: flour, rice, sugar, oil, daal.
- `getPackage` decides by member count only: 1 to 4 members get Small, 5 or more get Large. It does not read or change stock.
- **How R13 is tested without `distribute`:** the tests call `getPackage` with 1, 4, 5 and 10 members and check the package size and the five quantities. `getPackage` only reads the fixed package table. `distribute` stays "Not built yet" until Feature 3, and Feature 3 will call `getPackage` instead of copying the sizes.

## 5. Screens
- `app/stocks/page.tsx` shows a table of all five items with the current quantity and unit, including items at 0.
- An add form has an item select (the five items), a quantity box and an Add stock button.
- On success the table updates; on failure the page shows exactly one clear message in English and changes nothing.
- A low-stock warning names every item below 10. At exactly 10 there is no warning.
- A Small/Large package table shows the size, the family size and the five quantities, read from `getPackage`.
- The page saves `getData()` after each successful add and gives it back to `createRationDesk`, so stock stays after refresh.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk has 0 of all five items | R11-a | `tests/02-stock.test.ts` |
| R11-b: four items use kg and oil uses litres | R11-b | `tests/02-stock.test.ts` |
| R11-c: 50 kg of rice stays 50 kg after a refresh, and invalid saved stock starts at 0 without losing families | R11-c | `tests/02-stock.test.ts` |
| R12-a: adding 50 kg of rice sets rice to 50 and leaves the rest unchanged | R12-a | `tests/02-stock.test.ts` |
| R12-b: adding 20 more kg of rice makes 70 | R12-b | `tests/02-stock.test.ts` |
| R12-c: adding 0 is refused and stock is unchanged | R12-c | `tests/02-stock.test.ts` |
| R12-d: adding -5 is refused and stock is unchanged | R12-d | `tests/02-stock.test.ts` |
| R12-e: adding 2.5 is refused and stock is unchanged | R12-e | `tests/02-stock.test.ts` |
| R12-f: an unknown item is refused and stock is unchanged | R12-f | `tests/02-stock.test.ts` |
| R13-a: 1 member gets the Small package 10/5/2/2/2 | R13-a | `tests/02-stock.test.ts` |
| R13-b: 4 members get the Small package | R13-b | `tests/02-stock.test.ts` |
| R13-c: 5 members get the Large package | R13-c | `tests/02-stock.test.ts` |
| R13-d: 5 members get 20/10/4/4/4 | R13-d | `tests/02-stock.test.ts` |
| R13-e: 10 members get the Large package | R13-e | `tests/02-stock.test.ts` |
| R14-a: flour at 9 shows a warning | R14-a | `tests/02-stock.test.ts` |
| R14-b: flour at exactly 10 shows no warning | R14-b | `tests/02-stock.test.ts` |
| R14-c: flour at 11 shows no warning | R14-c | `tests/02-stock.test.ts` |
| R14-d: with flour 10, rice 5, sugar 10, oil 9 and daal 15, only rice and oil warn | R14-d | `tests/02-stock.test.ts` |
| R14-e: all items at 10 or more show no warning | R14-e | `tests/02-stock.test.ts` |
| R15-a: a new desk has no negative quantity | R15-a | `tests/02-stock.test.ts` |
| R15-b: adding -20 to 10 kg of rice is refused and rice stays 10 | R15-b | `tests/02-stock.test.ts` |

## 7. Risks
- R13 has no contract function. `getPackage` is the planned addition; without it R13 cannot be tested in this feature, and building `distribute` early would break the feature order.
- Units are display-only. R11-b is tested through `ITEM_UNITS`, so a typo in the page's unit column is caught only by the manual page check in Task 10.
- A refused add can change stock if the code adds first and checks later. Check everything first, then add once; R12-c to R12-f and R15-b catch it.
- A decimal or `NaN` quantity can come from the form. The page sends the number as typed and `addStock` uses one whole-number check; R12-e catches it.
- Low stock can be polluted by other items at 0. Each R14 test sets every item that should not warn to 10 or more.
- Saved stock can be corrupt or missing. The restore guard starts stock at 0 and keeps families; R11-c covers valid stock, and invalid stock is covered by the same guard. The spec now asks for stock to stay after refresh, so this follows Feature 1's saved-data pattern.
- The package sizes can be copied into `distribute` later and drift. Feature 3 must call `getPackage`.
