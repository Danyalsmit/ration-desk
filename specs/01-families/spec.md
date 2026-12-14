# Spec: Families

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The welfare desk registers families and keeps one list of them, so nobody is registered twice. On registration the desk sees at once if the family is eligible for ration.

## 2. User stories
- As a volunteer, I want to register a family, so that I see right away if it is eligible.
- As a volunteer, I want to see the list of registered families with masked CNIC, so that I can check who is registered without showing the CNIC.
- As a volunteer, I want a clear message when something is wrong, so that I can correct it and nothing wrong is saved.

## 3. Rules
- R1: A family needs the name of the head of the family. Spaces at the start and end are removed. A name of only spaces counts as empty.
- R2: The CNIC must look like 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit). Only this format is accepted.
- R3: The phone must be 11 digits and start with 03, like 03001234567.
- R4: The area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees from 0 to 40,000. Negative income and income above 40,000 are refused.
- R7: The same CNIC cannot be registered twice.
- R8: The status depends on income per person (income divided by members), rounded to  the nearest rupee. Up to Rs 8,000 is eligible. Above 8,000 and up to 12,000 is review (a supervisor must check, no ration yet). Above 12,000 is not eligible. A review family is saved with status review.rounded to the nearest rupee (a half goes up, so 8,000.5 becomes 8,001).
- R9: The full CNIC is never shown on screen. It is shown like `42101-*******-1`.
- R10: If something is wrong, nothing is saved and one clear message in English is shown.

## 4. Acceptance criteria
In every case the desk starts empty and all other details are valid, unless stated.

- R1-a: Given name Rashid Ali, when registering, then the family is saved.
- R1-b: Given an empty name, when registering, then it is refused and nothing is saved.
- R1-c: Given name "   " (only spaces), when registering, then it is refused and nothing is saved.
- R1-d: Given name "  Rashid Ali  ", when registering, then the family is saved with the name "Rashid Ali".
- R2-a: Given CNIC 42101-1111111-1, when registering, then the family is saved.
- R2-b: Given CNIC 4210111111111 (no dashes), when registering, then it is refused and nothing is saved.
- R2-c: Given CNIC 42101-111111-1 (6 digits in the middle), when registering, then it is refused and nothing is saved.
- R2-d: Given CNIC 4210-1111111-1 (4 digits at the start), when registering, then it is refused and nothing is saved.
- R2-e: Given CNIC 42101-1111111-12 (2 digits at the end), when registering, then it is refused and nothing is saved.
- R3-a: Given phone 03001234567, when registering, then the family is saved.
- R3-b: Given phone 0300123456 (10 digits), when registering, then it is refused and nothing is saved.
- R3-c: Given phone 030012345678 (12 digits), when registering, then it is refused and nothing is saved.
- R3-d: Given phone 04001234567, when registering, then it is refused and nothing is saved.
- R4-a: Given area Orangi, when registering, then the family is saved.
- R4-b: Given area Clifton, when registering, then it is refused and nothing is saved.
- R5-a: Given 1 member, when registering, then the family is saved.
- R5-b: Given 20 members, when registering, then the family is saved.
- R5-c: Given 0 members, when registering, then it is refused and nothing is saved.
- R5-d: Given 21 members, when registering, then it is refused and nothing is saved.
- R5-e: Given 2.5 members, when registering, then it is refused and nothing is saved.
- R6-a: Given 4 members and income 0, when registering, then the family is saved as eligible.
- R6-b: Given 4 members and income 40,000, when registering, then the family is saved.
- R6-c: Given 4 members and income 40,001, when registering, then it is refused and nothing is saved.
- R6-d: Given 4 members and income -1, when registering, then it is refused and nothing is saved.
- R6-e: Given 4 members and income 20000.5, when registering, then it is refused and nothing is saved.
- R7-a: Given a family with CNIC 42101-1111111-1 is registered, when the same CNIC is registered with another name, then it is refused, no second family is saved and the first family is unchanged.
- R8-a: Given 3 members and income 24,000 (8,000 per person), when registering, then the status is eligible.
- R8-b: Given 3 members and income 24,003 (8,001 per person), when registering, then the status is review.
- R8-c: Given 3 members and income 36,000 (12,000 per person), when registering, then the status is review.
- R8-d: Given 3 members and income 36,003 (12,001 per person), when registering, then the status is not eligible.
- R8-e: Given 3 members and income 24,001 (8,000.33 rounds to 8,000), when registering, then the status is eligible.
- R8-f: Given 3 members and income 24,002 (8,000.67 rounds to 8,001), when registering, then the status is review.
- R8-g: Given 1 member and income 8,000, when registering, then the status is eligible.
- R8-h: Given 1 member and income 12,000, when registering, then the status is review.
- R8-i: Given 1 member and income 12,001, when registering, then the status is not eligible.
- R8-j: Given 3 members and income 24,003, when registering, then the family is saved with status review and can be found by its CNIC.
- R8-k: Given 2 members and income 16,001 (8,000.5 per person, a half goes up to 8,001), when registering, then the status is review.
- R9-a: Given CNIC 42101-1234567-1, when it is shown on screen, then it appears as `42101-*******-1`.
- R9-b: Given a registered family with CNIC 42101-1234567-1, when the list is shown, then its CNIC appears as `42101-*******-1`.
- R10-a: Given phone 123, when registering, then it is refused, a message is returned and nothing is saved.
- R10-b: Given phone 123 and 0 members, when registering, then it is refused, exactly one message is returned and nothing is saved.

## 5. Edge cases
- Name with spaces at both ends: spaces removed, family saved.
- Name of only spaces: treated as empty, refused.
- Income 0: allowed, eligible.
- Income exactly 40,000 is allowed, 40,001 is refused.
- Income per person not whole (24,001 for 3 members): rounded to the nearest rupee first.
- Same CNIC registered again with different details: refused, first record unchanged.
- Several fields wrong at once: refused, one message, nothing saved.
- CNIC with a space before or after: refused, because it does not match the format.

## 6. Not included
- Deleting or editing families
- SMS or WhatsApp messages
- Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Income 0, negative, maximum? | 0 allowed, negative refused, maximum 40,000 |
| Income above 40,000? | Refused, family not saved |
| Name of only spaces? Spaces? | Refused. Spaces at the start and end are removed |
| CNIC format? | Only 42101-1234567-1 |
| Phone format? | Brief: 11 digits like 03001234567 (client note "0300-1234567" not used, see below) |
| Area? | Chosen from a list of the 5 areas |
| Duplicate CNIC? | Same 13 digits is a duplicate, refused |
| How many errors shown? | One at a time |
| Language of messages? | English |
| Income per person? | Rounded off (nearest rupee) |
| List of families? | Yes, in this version |
| Supervisor approval? | Not built in this version. A review family is saved as review |

## 8. Change log
- v1 (2026-12-14): first version
