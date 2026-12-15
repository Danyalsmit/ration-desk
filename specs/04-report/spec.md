# Spec: Monthly Report

- Feature: 04 Monthly Report
- Status: Draft

## 1. Goal

The welfare desk wants to know, for any month, how many families got ration, in which areas, how much stock was used, and which eligible families were missed. The supervisor can also download the same numbers as a CSV file.

## 2. User stories

- As a supervisor, I want to pick a month, so that I see the report for that month only.
- As a supervisor, I want to see how many families got ration, so that I know how many we helped.
- As a supervisor, I want to see families served in each area, so that I know which areas we reached.
- As a supervisor, I want to see how much of each item was used, so that I can plan the next stock.
- As a supervisor, I want to see eligible families who did not get ration, so that I can follow up with them.
- As a supervisor, I want to download the report as CSV, so that I can open it in Excel.

## 3. Rules

- R22: The report shows how many families got ration in the chosen month. Only rations given in that calendar month count. Refused attempts do not count.
- R23: The report shows families served in each of the five areas: Naya Nazimabad, Orangi, Korangi, Lyari and Malir. All five areas are always shown, even with 0.
- R24: The report shows how much of each of the five items was used in the chosen month, in its unit (kg, or litres for oil). All five items are always shown, even with 0. Stock used is the total of the packages given in that month.
- R25: The report lists eligible families who did not get ration in the chosen month, with name and masked CNIC. Families with status review or not eligible are never listed.
- R26: The report can be downloaded as a CSV file that opens in Excel and has the same numbers as the screen.

CSV format (decided in this spec): every row has three columns, with no header row.
- Row 1: Report, Month, the month (for example 2026-12)
- Row 2: Summary, Families served, the number
- Five area rows: Area, the area name, the number
- Five item rows: Stock used, the item name with its unit (for example flour kg), the quantity
- One row for each family not served: Not served, the name, the masked CNIC
- The full CNIC is never written in the file.

## 4. Acceptance criteria

- R22-a: Given a month with no rations, when its report is checked, then families served is 0.
- R22-b: Given two families got ration in 2026-12, when the report for 2026-12 is checked, then families served is 2.
- R22-c: Given one family got ration on 2026-11-30 and another on 2026-12-01, when the report for 2026-12 is checked, then families served is 1.
- R22-d: Given one family got ration on 2026-12-31 and another on 2027-01-01, when the report for 2026-12 is checked, then families served is 1.
- R22-e: Given two families got ration in 2026-12, when the page is refreshed and the report for 2026-12 is checked, then families served is still 2.
- R22-f: Given a family got ration and a second attempt in the same month was refused, when the report is checked, then that family is counted once.

- R23-a: Given a month with no rations, when the report is checked, then all five areas are shown with 0.
- R23-b: Given two families from Orangi and one from Lyari got ration in 2026-12, when the report is checked, then Orangi is 2, Lyari is 1 and Naya Nazimabad, Korangi and Malir are 0.
- R23-c: Given a family from Malir got ration in 2026-11, when the report for 2026-12 is checked, then Malir is 0.

- R24-a: Given a month with no rations, when the report is checked, then flour, rice, sugar, oil and daal are all 0.
- R24-b: Given one Small package and one Large package were given in 2026-12, when the report is checked, then used is flour 30 kg, rice 15 kg, sugar 6 kg, oil 6 litres and daal 6 kg.
- R24-c: Given one Small package was given in 2026-11, when the report for 2026-12 is checked, then all five items are 0.
- R24-d: Given a ration was refused for not enough stock in 2026-12, when the report is checked, then nothing is counted for that attempt.

- R25-a: Given three eligible families and only one got ration in 2026-12, when the report is checked, then the other two are listed with name and masked CNIC.
- R25-b: Given a family with status review and a family with status not eligible, when the report is checked, then neither is listed.
- R25-c: Given all eligible families got ration in 2026-12, when the report is checked, then the list is empty.
- R25-d: Given no families are registered, when the report is checked, then the list is empty.
- R25-e: Given an eligible family got ration in 2026-11 but not in 2026-12, when the report for 2026-12 is checked, then that family is listed.
- R25-f: Given an eligible family with CNIC 42101-1234567-1 is listed, when the list is shown, then its CNIC is shown as 42101-*******-1.

- R26-a: Given one Small package was given to one Orangi family in 2026-12, when the CSV is made, then its rows contain the same families served, area counts, stock used and not-served families as the screen.
- R26-b: Given the report for 2026-12, when the CSV is made, then the first row has Report, Month and 2026-12.
- R26-c: Given an eligible family with CNIC 42101-1234567-1 is not served, when the CSV is made, then the file has the masked CNIC and not the full one.
- R26-d: Given a month with no rations, when the CSV is made, then all five areas and all five items are in the file with 0.

## 5. Edge cases

- A month with no rations at all shows zeros and still lists every eligible family as not served.
- Rations from other months never count, including the last day and the first day of a month.
- A refused attempt never counts in any number.
- All five areas and all five items always appear, even with 0.
- A family of 5 or more counts as one family served, with Large package quantities in stock used.
- A family name with a comma must still give a valid CSV.
- The full CNIC is never shown on screen or written in the CSV.

## 6. Not included

- Editing or deleting rations or families.
- SMS or WhatsApp messages.
- Printing.
- Charts.
- Reports for a range of months.

## 7. Questions and client answers

These are my proposed answers. Confirm each one with the client before this spec is Checked.

| Question | Client's answer |
|---|---|
| What does the CSV contain? | To confirm: the format in section 3. |
| Who is listed as not served? | To confirm: only eligible families. Review and not eligible are never listed. |
| Is a family that registered after the chosen month listed as not served? | To confirm: the report uses the families as they are today. |
| Does a month with no rations still show all areas and items? | To confirm: yes, all with 0. |

## 8. Change log

- v1 (2026-12-15): First version.