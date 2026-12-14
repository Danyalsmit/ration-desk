# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
- Put every rule in `lib/ration-desk.ts`. `createRationDesk` keeps families in memory and rebuilds them from saved data.
- `registerFamily` does every check itself, including area, whole-number members and whole-number income. The page only collects input and shows the result.
- Write one test per acceptance criterion in `tests/01-families.test.ts` before building the matching rule.
- The page at `app/families/page.tsx` calls the desk, saves `getData()` and shows one message on failure, the status on success, and a list with masked CNICs.
- The status is `not_eligible` in code and "not eligible" on screen.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getFamilyList`, `getData` and the R1 to R10 rules |
| `tests/01-families.test.ts` | new | one test for each acceptance criterion from R1-a to R10-b, plus the saved-data guard |
| `app/families/page.tsx` | new | register form, one error message, and the family list with masked CNICs |

## 3. Data
One saved object holds a `families` list in the order the families were registered. Each family has these fields:

| Field | Example |
|---|---|
| name | Rashid Ali |
| cnic | 42101-1234567-1 |
| phone | 03001234567 |
| area | Orangi |
| members | 4 |
| income | 40000 |
| status | review |

- The name is stored after trimming the spaces at the start and end.
- The CNIC is stored exactly as accepted, with dashes. It is never trimmed or reformatted.
- The status is one of `eligible`, `review` or `not_eligible`. The third one is shown as "not eligible" on screen.
- `getData` returns this saved object and the page stores it. `createRationDesk` takes it back next time.
- If saved data is missing, is not an object, has no `families` list, or any saved family fails the R1 to R8 checks, `createRationDesk` starts with an empty list and does not crash.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic` | CNIC string | masked CNIC string | R9 |
| `createRationDesk` | saved data, or nothing | a desk with the functions below; empty if saved data is invalid | R1 to R10 |
| `validateInput` | name, CNIC, phone, area, members, income | nothing, or one error message | R1 to R6, R10 |
| `registerFamily` | the six input fields | ok with the status, or one error message | R1 to R8, R10 |
| `getFamily` | CNIC string | the family, or nothing | R7, R8-j |
| `getFamilyList` | nothing | rows with name, masked CNIC, area and status, in registration order | R9-b |
| `getData` | nothing | the saved data | setup |
| `roundPerPerson` | income and members | income per person in whole rupees, a half goes up | R8 |
| `statusFor` | income and members | `eligible`, `review` or `not_eligible` | R8 |
| `sameCnic` | two CNIC strings | true only when the two strings match exactly | R7 |

- `registerFamily` checks area, whole-number members and whole-number income itself, not only the page.
- `registerFamily` and `getFamily` compare CNICs the same way: exact string equality, with no trimming and no reformatting.
- The name is trimmed before saving.
- Income per person is rounded to the nearest rupee, with a half going up, before comparing with 8,000 and 12,000.
- Income is accepted only from 0 to 40,000 inclusive.
- `getFamilyList` is added for the list in R9-b. The existing names, inputs and outputs in the contract stay unchanged.

## 5. Screens
- The families page has one form: name, CNIC, phone, area (a list of the 5 areas), members and income, with a Register button.
- On success the page shows the new family's status: "eligible", "review" or "not eligible".
- On failure the page shows exactly one clear message in English and adds no family.
- Below the form is the list of registered families in registration order, each with its name, masked CNIC, area and status. An empty list shows a short message.
- The full CNIC is never rendered. The list comes from `getFamilyList` and any other display uses `maskCnic`.
- The page saves `getData()` after each successful registration and gives the saved data back to `createRationDesk` when it starts.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: name Rashid Ali is saved | R1-a | `tests/01-families.test.ts` |
| R1-b: an empty name is refused and nothing is saved | R1-b | `tests/01-families.test.ts` |
| R1-c: a name of only spaces is refused and nothing is saved | R1-c | `tests/01-families.test.ts` |
| R1-d: spaces around the name are trimmed before saving | R1-d | `tests/01-families.test.ts` |
| R2-a: CNIC 42101-1111111-1 is saved | R2-a | `tests/01-families.test.ts` |
| R2-b: a CNIC without dashes is refused | R2-b | `tests/01-families.test.ts` |
| R2-c: a CNIC with 6 digits in the middle is refused | R2-c | `tests/01-families.test.ts` |
| R2-d: a CNIC with 4 digits at the start is refused | R2-d | `tests/01-families.test.ts` |
| R2-e: a CNIC with 2 digits at the end is refused | R2-e | `tests/01-families.test.ts` |
| R3-a: phone 03001234567 is saved | R3-a | `tests/01-families.test.ts` |
| R3-b: a 10-digit phone is refused | R3-b | `tests/01-families.test.ts` |
| R3-c: a 12-digit phone is refused | R3-c | `tests/01-families.test.ts` |
| R3-d: a phone starting 04 is refused | R3-d | `tests/01-families.test.ts` |
| R4-a: area Orangi is saved | R4-a | `tests/01-families.test.ts` |
| R4-b: area Clifton is refused | R4-b | `tests/01-families.test.ts` |
| R5-a: 1 member is saved | R5-a | `tests/01-families.test.ts` |
| R5-b: 20 members are saved | R5-b | `tests/01-families.test.ts` |
| R5-c: 0 members are refused | R5-c | `tests/01-families.test.ts` |
| R5-d: 21 members are refused | R5-d | `tests/01-families.test.ts` |
| R5-e: 2.5 members are refused | R5-e | `tests/01-families.test.ts` |
| R6-a: income 0 is saved as eligible | R6-a | `tests/01-families.test.ts` |
| R6-b: income 40,000 is saved | R6-b | `tests/01-families.test.ts` |
| R6-c: income 40,001 is refused | R6-c | `tests/01-families.test.ts` |
| R6-d: income -1 is refused | R6-d | `tests/01-families.test.ts` |
| R6-e: income 20,000.5 is refused | R6-e | `tests/01-families.test.ts` |
| R7-a: the same CNIC is refused and the first family is unchanged | R7-a | `tests/01-families.test.ts` |
| R8-a: 24,000 for 3 members is eligible | R8-a | `tests/01-families.test.ts` |
| R8-b: 24,003 for 3 members is review | R8-b | `tests/01-families.test.ts` |
| R8-c: 36,000 for 3 members is review | R8-c | `tests/01-families.test.ts` |
| R8-d: 36,003 for 3 members is not_eligible | R8-d | `tests/01-families.test.ts` |
| R8-e: 24,001 for 3 members rounds down to eligible | R8-e | `tests/01-families.test.ts` |
| R8-f: 24,002 for 3 members rounds up to review | R8-f | `tests/01-families.test.ts` |
| R8-g: 8,000 for 1 member is eligible | R8-g | `tests/01-families.test.ts` |
| R8-h: 12,000 for 1 member is review | R8-h | `tests/01-families.test.ts` |
| R8-i: 12,001 for 1 member is not_eligible | R8-i | `tests/01-families.test.ts` |
| R8-j: a review family is saved and found by its CNIC | R8-j | `tests/01-families.test.ts` |
| R8-k: a half rupee rounds up to review | R8-k | `tests/01-families.test.ts` |
| R9-a: maskCnic hides the middle of the CNIC | R9-a | `tests/01-families.test.ts` |
| R9-b: the family list shows a masked CNIC | R9-b | `tests/01-families.test.ts` |
| R10-a: phone 123 is refused with one message and nothing saved | R10-a | `tests/01-families.test.ts` |
| R10-b: two wrong fields give exactly one message and save nothing | R10-b | `tests/01-families.test.ts` |
| Invalid saved data starts empty and does not crash | Saved-data guard (plan note) | `tests/01-families.test.ts` |

## 7. Risks
-- The brief has no 40,000 cap and no rounding, but the client confirmed both (maximum 40,000 is final; rounding to the nearest rupee, a half goes up). The spec follows the client. If the lead's tests disagree, change R6, R8 and their tests together.
- Rounding at exactly 8,000.5 and 12,000.5 can go either way. Keep one rounding helper, make halves go up, and keep the R8-k test.
- The code status `not_eligible` can leak to the screen. Map it to "not eligible" in one place and check it by hand on the page.
- CNIC comparison can drift between `registerFamily` and `getFamily`. Both must use the same helper, with no trimming.
- A multi-field failure can save a partial family. Check every field first, then save once; R10-b catches this.
- The list can show a full CNIC. Build it only from `getFamilyList` and `maskCnic`; R9-b catches this.
- Saved data can be corrupt. The guard in `createRationDesk` starts empty instead of crashing, and the saved-data test covers it.
- The page can duplicate the rules. Keep every check in `registerFamily` so the page cannot save a family the rules would refuse.
