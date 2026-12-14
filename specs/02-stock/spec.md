# Spec: Stock

- Feature: 02 Stock
- Status: Draft

## 1. Goal

Volunteers need to manage the available ration stock at the welfare desk. They can add incoming stock, see current quantities and know which items are running low before giving ration to families.

## 2. User stories

- As a volunteer, I want to add stock when new items arrive, so that the available quantities stay updated.
- As a volunteer, I want to see the current stock of all five items, so that I know what is available.
- As a volunteer, I want to see a low-stock warning, so that I know which items need attention.
- As a volunteer, I want to see the Small and Large packages, so that I know how much ration each family receives.

## 3. Rules

- R11: The desk keeps five items: flour, rice, sugar, oil and daal. Their starting quantities are all zero. Flour, rice, sugar and daal use kg. Oil uses litres.
- R12: Volunteers can add stock by selecting an item and entering a whole number greater than zero.
- R13: Families with 1 to 4 members receive the Small package (10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal). Families with 5 or more members receive the Large package (20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal).

- R14: Every item has a low-stock threshold of 10 in its respective unit. A warning appears when stock is below 10. Exactly 10 does not show a warning.
- R15: Stock quantities can never go below zero.


## 4. Acceptance criteria

- R11-a: Given a new desk, when stock is checked, then all five items must have a starting quantity of 0.

- R11-b: Given the five stock items, when the stock table is displayed, then flour, rice, sugar and daal must show kg, and oil must show litres.

- R11-c: Given 50 kg of rice was added, when the page is refreshed, then rice stock is still 50 kg.

- R12-a: Given an empty desk, when a volunteer adds 50 kg of rice, then rice stock becomes 50 kg and all other items remain unchanged.

- R12-b: Given 50 kg of rice, when a volunteer adds another 20 kg, then rice stock becomes 70 kg.

- R12-c: Given an empty desk, when a volunteer tries to add 0, then the request is refused and no stock changes.

- R12-d: Given an empty desk, when a volunteer tries to add -5, then the request is refused and no stock changes.

- R12-e: Given an empty desk, when a volunteer tries to add 2.5, then the request is refused and no stock changes.

- R12-f: Given an empty desk, when a volunteer selects an unknown item, then the request is refused and no stock changes.

- R13-a: Given a family with 1 member, when its package is checked, then it receives 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil and 2 kg daal.

- R13-b: Given a family with 4 members, when its package is checked, then it receives the Small package.

- R13-c: Given a family with 5 members, when its package is checked, then it receives the Large package.

- R13-d: Given a family with 5 members, when its package is checked, then it receives 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil and 4 kg daal.

- R13-e: Given a family with 10 members, when its package is checked, then it receives the Large package.

- R14-a: Given flour stock is 9 kg, when stock is checked, then a low-stock warning appears for flour.

- R14-b: Given flour stock is exactly 10 kg, when stock is checked, then no low-stock warning appears for flour.

- R14-c: Given flour stock is 11 kg, when stock is checked, then no low-stock warning appears for flour.

- R14-d: Given flour is 10 kg, rice is 5 kg, sugar is 10 kg, oil is 9 litres and daal is 15 kg, when stock is checked, then warnings appear for rice and oil only.

- R14-e: Given all five items have stock of 10 or more in their respective units, when stock is checked, then no low-stock warning appears.

- R15-a: Given a new desk with zero stock, when stock is checked, then no item has a negative quantity.

- R15-b: Given 10 kg of rice, when a volunteer tries to add -20 kg, then the request is refused and rice stays 10 kg.

## 5. Edge cases

- Adding zero stock must be refused.
- Adding a negative quantity must be refused.
- Adding a decimal quantity such as 2.5 must be refused.
- Selecting an unknown item must be refused.
- A refused stock addition must leave all five stock quantities unchanged.
- Stock starting at zero must not display a negative quantity.
- Exactly 10 must not trigger a low-stock warning.
- Stock below 10 must trigger a warning.
- All five items must appear in the stock table, including items with zero stock.
- The warning must name every item whose stock is below 10.

## 6. Not included

- Registering or editing families.
- Giving ration to families.
- Reducing stock through ration distribution.
- Monthly reports.
- SMS or WhatsApp messages.
- Printing.
- Deleting stock records.

## 7. Questions and client answers

| Question | Client's answer |
|---|---|
| At what quantity should an item be considered running low? | Below 10 in its respective unit. |
| Should a warning appear at exactly 10? | No. Warning appears only below 10. |
| Does every item have the same low-stock threshold? | Yes. All five items use 10 in their respective units. |

## 8. Change log

- v1 (2026-12-15): First version based on the client brief and assignment requirements. Client answers for R14 added.