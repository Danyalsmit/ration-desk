# Spec: Distribution Day
 
- Feature: 03 Distribution Day
- Status: Draft
 
## 1. Goal
 
Welfare desk staff ko registered aur eligible families ko unke family size ke mutabiq ration dene ki sahulat dena. Har successful distribution ka record aur slip bane, aur stock khud update ho.
 
## 2. User stories
 
- As a staff member, I want to enter a family's CNIC so I can find its registration and eligibility.
- As a staff member, I want the system to check eligibility and stock before distribution so that ration is given correctly.
- As a staff member, I want a slip after successful distribution so that the family has proof of receiving ration.
- As a staff member, I want stock to update automatically so that remaining stock stays accurate.
 
## 3. Rules
 
R16: Eligibility
- Sirf eligible families ko ration diya jayega.
- Review aur Not Eligible status wali families ko ration nahi milega.
- Refusal ki wajah simple words mein show hogi.
 
R17: CNIC registration
- Sirf registered CNIC par ration process ho sakta hai.
- Unregistered CNIC ko refuse kiya jayega.
 
R18: Har calendar month mein ek ration
- Har family ko ek calendar month mein sirf ek baar ration milega.
- Naya calendar month shuru hone par family dobara ration le sakti hai.
- Month aur saal dono dekhe jayenge.
 
R19: Package size aur stock
- 1 se 4 members: Small package (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg).
- 5 ya zyada members: Large package (flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg).
- Kisi ek item ka stock bhi kam ho toh poori distribution refuse hogi.
- Stock exactly required quantity ke barabar ho toh distribution allowed hogi.
- Refused distribution se stock ya record mein koi change nahi hoga.
 
R20: Stock deduction
- Sirf successful distribution par package ke tamam items ka stock kam hoga.
- Updated stock aur low-stock warning show hogi (10 se neeche warning, exactly 10 par nahi).
 
R21: Slip number
- Har successful distribution par unique sequential slip number banega: R-0001, R-0002, R-0003...
- Refused attempt par slip number nahi banega aur numbering aage nahi barhegi.
 
Refusal priority (ek se zyada wajah hon toh sirf pehli show hogi):
1. CNIC registered nahi.
2. Family eligible nahi.
3. Is calendar month mein pehle ration le chuki hai.
4. Stock kam hai.
 
## 4. Acceptance criteria
 
- R16-a: Given an eligible family and enough stock, when ration is given, then distribution is successful.
- R16-b: Given a family with status Review, when ration is requested, then it is refused as not eligible and stock does not change.
- R16-c: Given a family with status Not Eligible, when ration is requested, then it is refused as not eligible and stock does not change.
 
- R17-a: Given CNIC 42101-9999999-9 is not registered, when ration is requested, then it is refused as not registered and stock does not change.
 
- R18-a: Given a family received ration on 2026-01-15, when it asks again on 2026-01-20, then it is refused as already received and stock does not change.
- R18-b: Given a family received ration on 2026-01-31, when it asks on 2026-02-01 with enough stock, then distribution is successful.
- R18-c: Given a family received ration on 2026-12-31, when it asks on 2027-01-01 with enough stock, then distribution is successful.
- R18-d: Given a family received ration on 2026-01-15, when it asks on 2027-01-15 with enough stock, then distribution is successful.
 
- R19-a: Given an eligible family of 4 members, when ration is given, then it gets the Small package.
- R19-b: Given an eligible family of 5 members, when ration is given, then it gets the Large package.
- R19-c: Given stock is exactly 10 flour, 5 rice, 2 sugar, 2 oil and 2 daal, when a family of 4 gets ration, then it is successful and all stock becomes 0.
- R19-d: Given stock is exactly 20 flour, 10 rice, 4 sugar, 4 oil and 4 daal, when a family of 5 gets ration, then it is successful and all stock becomes 0.
- R19-e: Given flour is 9 and all other items are 50, when a family of 4 asks for ration, then it is refused as not enough stock and all quantities stay unchanged.
 
- R20-a: Given all five items are 50, when a family of 4 gets ration, then stock becomes flour 40, rice 45, sugar 48, oil 48 and daal 48.
- R20-b: Given all five items are 50, when a family of 5 gets ration, then stock becomes flour 30, rice 40, sugar 46, oil 46 and daal 46.
- R20-c: Given flour is 19 and all other items are 50, when a family of 4 gets ration, then flour becomes 9 and a low-stock warning appears for flour.
- R20-d: Given flour is 20 and all other items are 50, when a family of 4 gets ration, then flour becomes 10 and no low-stock warning appears.
 
- R21-a: Given no ration has been given, when the first distribution succeeds, then the slip number is R-0001.
- R21-b: Given R-0001 was issued, when another family gets ration, then its slip number is R-0002.
- R21-c: Given the first attempt is refused, when the next distribution succeeds, then its slip number is R-0001.
- R21-d: Given a distribution succeeds, when the slip is shown, then it has slip number, family name, masked CNIC, area, date, package size and all five quantities.
- R21-e: Given a family received ration and got R-0001, when the page is refreshed, then the same family is still refused for that month, the stock stays reduced and the next slip is R-0002.
 
Refusal priority
- R17-b: Given a CNIC is not registered and stock is zero, when ration is requested, then the reason is not registered.
- R16-d: Given a Review family and stock is zero, when ration is requested, then the reason is not eligible.
- R18-e: Given a family already received ration this month and stock is zero, when it asks again, then the reason is already received.
 
## 5. Edge cases
 
- Blank ya ghalat format wala CNIC "not registered" ki tarah refuse hoga.
- Family size exactly 4 aur exactly 5.
- Package ke sirf ek item ka stock kam ho.
- Stock exactly required quantity ke barabar ho.
- Successful distribution ke baad stock zero ho jaye.
- 31 December ke baad 1 January.
- Refused attempt se stock, record aur slip number kuch change na ho.
 
## 6. Not included
 
- New family registration.
- Family details ya eligibility status update karna.
- Stock entry.
- Monthly report.
- Package quantities edit karna.
- Refused attempts ki slip.
- SMS or WhatsApp messages.
- Printing.
- Deleting or editing families.
 
## 7. Questions and client answers
 
| Question | Client answer / decision |
|---|---|
| Ration limit 30 days hogi ya calendar month? | Calendar month mein ek baar. |
| Multiple refusal reasons hon toh priority kya hogi? | Not registered, not eligible, already received, not enough stock. |
| Slip number ka format kya hoga? | R-0001, R-0002, R-0003... |
| Refused attempt par slip number banega? | Nahi. Sirf successful distribution par. |
| Exactly enough stock ho toh distribution hogi? | Haan. |
| Family of 4 aur 5 ka package? | 4 members tak Small, 5 ya zyada Large. |
| Distribution date kya hogi? | Default aaj ki date, staff badal sakta hai (assignment: "today by default"). |
 
## 8. Change log
 
- v1 (2026-12-15): First version.
 